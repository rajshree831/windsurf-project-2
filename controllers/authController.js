const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Customer = require('../models/customer');
const Provider = require('../models/provider');

const generateToken = (user, userType) => {
  return jwt.sign(
    { user: { id: user.id, type: userType } },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
};

// Register a new customer
exports.registerCustomer = async (req, res) => {
  try {
    const { name, email, password, address, contact } = req.body;

    // Check if user already exists
    let user = await Customer.findByEmail(email);
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create new customer
    const newCustomer = await Customer.create({
      name,
      email,
      password,
      address,
      contact
    });

    // Generate JWT
    const token = generateToken(newCustomer, 'customer');

    res.status(201).json({
      token,
      user: {
        id: newCustomer.c_id,
        name: newCustomer.name,
        email: newCustomer.email,
        type: 'customer'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Server error');
  }
};

// Register a new provider
exports.registerProvider = async (req, res) => {
  try {
    const { name, email, password, address, contact } = req.body;

    // Check if user already exists
    let user = await Provider.findByEmail(email);
    if (user) {
      return res.status(400).json({ message: 'Provider already exists' });
    }

    // Create new provider
    const newProvider = await Provider.create({
      name,
      email,
      password,
      address,
      contact
    });

    // Generate JWT
    const token = generateToken(newProvider, 'provider');

    res.status(201).json({
      token,
      user: {
        id: newProvider.p_id,
        name: newProvider.name,
        email: newProvider.email,
        type: 'provider'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Server error');
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password, userType } = req.body;
    
    // Determine which model to use based on userType
    const Model = userType === 'provider' ? Provider : Customer;
    
    // Check if user exists
    const user = await Model.findByEmail(email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate JWT
    const token = generateToken(user, userType);

    res.json({
      token,
      user: {
        id: user[userType === 'provider' ? 'p_id' : 'c_id'],
        name: user.name,
        email: user.email,
        type: userType
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Server error');
  }
};

// Get current user
exports.getMe = async (req, res) => {
  try {
    const { id, type } = req.user;
    
    const Model = type === 'provider' ? Provider : Customer;
    const user = await Model.findById(id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        type,
        ...(type === 'customer' ? { address: user.address, contact: user.contact } : {})
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Server error');
  }
};
