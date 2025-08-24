// sodp_frontend/src/pages/Register.js
import React from 'react';

function Register() {
  return (
    <div className="register-page">
      <h2>Register</h2>
      <p>This is the Register page. You will add your registration form here.</p>
      {/* Your registration form will go here */}
      <form>
        <div>
          <label htmlFor="regUsername">Username:</label>
          <input type="text" id="regUsername" name="regUsername" />
        </div>
        <div>
          <label htmlFor="regEmail">Email:</label>
          <input type="email" id="regEmail" name="regEmail" />
        </div>
        <div>
          <label htmlFor="regPassword">Password:</label>
          <input type="password" id="regPassword" name="regPassword" />
        </div>
        <div>
          <label htmlFor="confirmPassword">Confirm Password:</label>
          <input type="password" id="confirmPassword" name="confirmPassword" />
        </div>
        <button type="submit">Register</button>
      </form>
    </div>
  );
}

export default Register;