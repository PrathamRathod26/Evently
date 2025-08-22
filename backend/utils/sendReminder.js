import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const sendReminder = async (rsvp) => {

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"Evently Reminders" <${process.env.MAIL_USER}>`,
    to: rsvp.email,
    subject: `Reminder: ${rsvp.event_name} is coming up!`,
    html: `
      <h1>Hi ${rsvp.username},</h1>
      <p>This is a friendly reminder that the event <strong>${rsvp.event_name}</strong> is happening soon!</p>
      <p><strong>Date:</strong> ${new Date(rsvp.event_date).toLocaleDateString()}</p>
      <p><strong>Time:</strong> ${new Date(rsvp.event_date).toLocaleTimeString()}</p>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending reminder email:", error);
    throw new Error("Failed to send reminder email");
    
  }
}

export default sendReminder;