const bcrypt = require('bcryptjs');
const { query } = require('../config/db');

const Customer = {
  async findByEmail(email) {
    const result = await query('SELECT * FROM customers WHERE email = $1', [email]);
    return result.rows[0];
  },

  async create({ name, email, password, address, contact }) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await query(
      'INSERT INTO customers (name, email, password, address, contact) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, email, hashedPassword, address, contact]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await query('SELECT c_id as id, name, email, address, contact FROM customers WHERE c_id = $1', [id]);
    return result.rows[0];
  }
};

module.exports = Customer;
