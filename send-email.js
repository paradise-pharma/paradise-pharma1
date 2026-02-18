// netlify/functions/send-email.js
// This function handles contact form submissions and sends emails via Resend

// Resend API endpoint
const RESEND_API_URL = 'https://api.resend.com/emails';

exports.handler = async (event) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    // Parse the incoming form data
    const data = JSON.parse(event.body);
    const { name, email, phone, company, subject, message } = data;

    // Validate required fields
    if (!name || !email || !phone || !message) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required fields' })
      };
    }

    // Get the API key from environment variables
    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    
    if (!RESEND_API_KEY) {
      console.error('RESEND_API_KEY is not set');
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Email service configuration error' })
      };
    }

    // Create HTML email content with beautiful formatting
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #1e293b;
            background-color: #f8fafc;
          }
          .container {
            max-width: 600px;
            margin: 40px auto;
            background: white;
            border-radius: 24px;
            overflow: hidden;
            box-shadow: 0 20px 40px -15px rgba(10, 92, 74, 0.2);
          }
          .header {
            background: linear-gradient(135deg, #0a5c4a, #1a7b65);
            color: white;
            padding: 40px 30px;
            text-align: center;
          }
          .header h1 {
            font-size: 28px;
            margin-bottom: 10px;
            font-weight: 700;
          }
          .header p {
            opacity: 0.9;
            font-size: 16px;
          }
          .content {
            padding: 40px 30px;
          }
          .field-group {
            margin-bottom: 30px;
          }
          .field-label {
            font-size: 14px;
            font-weight: 600;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
          }
          .field-value {
            font-size: 18px;
            color: #0f172a;
            background: #f8fafc;
            padding: 15px 20px;
            border-radius: 12px;
            border-left: 4px solid #f4a261;
            font-weight: 500;
          }
          .message-box {
            background: #f8fafc;
            padding: 20px;
            border-radius: 12px;
            border-left: 4px solid #f4a261;
            white-space: pre-wrap;
            font-size: 16px;
            line-height: 1.8;
            color: #1e293b;
          }
          .footer {
            background: #f1f5f9;
            padding: 30px;
            text-align: center;
            border-top: 1px solid #e2e8f0;
          }
          .footer p {
            color: #64748b;
            font-size: 14px;
          }
          .footer a {
            color: #0a5c4a;
            text-decoration: none;
            font-weight: 600;
          }
          .footer a:hover {
            text-decoration: underline;
          }
          .badge {
            display: inline-block;
            background: linear-gradient(135deg, #f4a261, #e9c46a);
            color: #1e293b;
            padding: 4px 12px;
            border-radius: 50px;
            font-size: 12px;
            font-weight: 600;
            margin-left: 10px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>New Contact Form Submission</h1>
            <p>Paradise Pharma - Quality Pharmaceutical Manufacturer</p>
          </div>
          <div class="content">
            <div class="field-group">
              <div class="field-label">Name</div>
              <div class="field-value">${escapeHtml(name)}</div>
            </div>
            
            <div class="field-group">
              <div class="field-label">Email</div>
              <div class="field-value">${escapeHtml(email)}</div>
            </div>
            
            <div class="field-group">
              <div class="field-label">Phone</div>
              <div class="field-value">${escapeHtml(phone)}</div>
            </div>
            
            ${company ? `
            <div class="field-group">
              <div class="field-label">Company</div>
              <div class="field-value">${escapeHtml(company)}</div>
            </div>
            ` : ''}
            
            <div class="field-group">
              <div class="field-label">Subject</div>
              <div class="field-value">${escapeHtml(subject)} <span class="badge">New Inquiry</span></div>
            </div>
            
            <div class="field-group">
              <div class="field-label">Message</div>
              <div class="message-box">${escapeHtml(message).replace(/\n/g, '<br>')}</div>
            </div>
          </div>
          <div class="footer">
            <p>This message was sent from the Paradise Pharma contact form.</p>
            <p>© 2026 Paradise Pharma. All rights reserved.</p>
            <p style="margin-top: 15px;">
              <a href="https://paradisepharmaceutical.com">Visit Website</a> | 
              <a href="https://maps.google.com/?q=23+KM+Sheikhupura+Road+Lahore+Pakistan">View Location</a>
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Create plain text version
    const textContent = `
New Contact Form Submission - Paradise Pharma

Name: ${name}
Email: ${email}
Phone: ${phone}
${company ? `Company: ${company}\n` : ''}Subject: ${subject}

Message:
${message}

---
This message was sent from the Paradise Pharma contact form.
    `;

    // Send email via Resend
    const response = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Paradise Pharma <noreply@paradisepharmaceutical.com>',
        to: ['alizaidi@paradisepharmaceutical.com'],
        reply_to: email,
        subject: `New Contact: ${subject} from ${name}`,
        html: htmlContent,
        text: textContent,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Resend API error:', result);
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: 'Failed to send email' })
      };
    }

    // Return success response
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        success: true, 
        message: 'Email sent successfully',
        id: result.id 
      }),
    };

  } catch (error) {
    console.error('Function error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};

// Helper function to escape HTML to prevent XSS
function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}