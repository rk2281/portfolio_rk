const nodemailer = require('nodemailer');
const path = require('path');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransporter({
      service: 'gmail',
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async verifyConnection() {
    try {
      await this.transporter.verify();
      console.log('✅ Email service connection verified');
      return true;
    } catch (error) {
      console.error('❌ Email service connection failed:', error.message);
      return false;
    }
  }

  async sendAdminNotification(contactData) {
    const { name, email, message, createdAt } = contactData;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // Admin email
      subject: `🔔 New Portfolio Contact: ${name}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 20px; border-radius: 12px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 600;">💼 New Portfolio Contact</h1>
          </div>
          
          <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <h2 style="color: #1f2937; margin-top: 0; font-size: 20px;">Contact Details</h2>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 10px 0; color: #374151;"><strong>👤 Name:</strong> ${name}</p>
              <p style="margin: 10px 0; color: #374151;"><strong>📧 Email:</strong> <a href="mailto:${email}" style="color: #3b82f6; text-decoration: none;">${email}</a></p>
              <p style="margin: 10px 0; color: #374151;"><strong>📅 Date:</strong> ${new Date(createdAt).toLocaleString()}</p>
            </div>
            
            <h3 style="color: #1f2937; margin-top: 25px;">💬 Message</h3>
            <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 20px; margin: 15px 0; border-radius: 0 8px 8px 0;">
              <p style="margin: 0; color: #1f2937; line-height: 1.6; white-space: pre-wrap;">${message}</p>
            </div>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="mailto:${email}?subject=Re: Your Portfolio Contact&body=Hi ${name},%0D%0A%0D%0AThank you for reaching out!" 
                 style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 25px; text-decoration: none; border-radius: 25px; font-weight: 600; display: inline-block;">
                📨 Reply to ${name}
              </a>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px;">
            <p>This email was sent from your portfolio contact form.</p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Admin notification sent for contact from ${name}`);
    } catch (error) {
      console.error('❌ Failed to send admin notification:', error.message);
      throw error;
    }
  }

  async sendUserConfirmation(contactData) {
    const { name, email } = contactData;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: '✅ Thank you for contacting me!',
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 20px; border-radius: 12px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 600;">🙏 Thank You!</h1>
          </div>
          
          <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <h2 style="color: #1f2937; margin-top: 0; font-size: 22px;">Hi ${name}!</h2>
            
            <p style="color: #374151; line-height: 1.6; font-size: 16px;">
              Thank you for reaching out through my portfolio! I've received your message and truly appreciate you taking the time to contact me.
            </p>
            
            <div style="background: linear-gradient(135deg, #ddd6fe 0%, #e0e7ff 100%); padding: 20px; border-radius: 12px; margin: 25px 0;">
              <h3 style="color: #5b21b6; margin-top: 0; font-size: 18px;">⚡ What happens next?</h3>
              <ul style="color: #374151; padding-left: 20px; line-height: 1.8;">
                <li>I'll review your message personally</li>
                <li>You can expect a response within 24-48 hours</li>
                <li>I'll reach out directly to this email address</li>
              </ul>
            </div>
            
            <p style="color: #374151; line-height: 1.6; font-size: 16px;">
              In the meantime, feel free to:
            </p>
            
            <div style="display: flex; flex-wrap: wrap; gap: 15px; margin: 20px 0;">
              <a href="https://github.com/rk2281" style="background: #24292e; color: white; padding: 10px 20px; text-decoration: none; border-radius: 25px; font-size: 14px; font-weight: 600;">
                🔗 Check out my GitHub
              </a>
              <a href="https://www.linkedin.com/in/rachitkapoor1/" style="background: #0077b5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 25px; font-size: 14px; font-weight: 600;">
                💼 Connect on LinkedIn
              </a>
            </div>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin-top: 25px; text-align: center;">
              <p style="margin: 0; color: #6b7280; font-size: 14px; font-style: italic;">
                "Great things are built by great people working together!" 🚀
              </p>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px;">
            <p>Best regards,<br><strong>Rachit Kapoor</strong><br>Full-Stack Developer</p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Confirmation email sent to ${email}`);
    } catch (error) {
      console.error('❌ Failed to send confirmation email:', error.message);
      throw error;
    }
  }
}

module.exports = new EmailService();