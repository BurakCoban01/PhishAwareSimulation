import nodemailer from 'nodemailer';

interface EmailOptions {
    to: string;
    subject: string;
    html: string;
    trackingToken?: string;
}

interface EmailTemplate {
    id: string;
    subject: string;
    html: string;
}

// Email templates for phishing simulations
export const emailTemplates: Record<string, EmailTemplate> = {
    'urgent-invoice': {
        id: 'urgent-invoice',
        subject: '⚠️ ACİL: Ödenmemiş Fatura - Hesabınız Askıya Alınacak',
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #dc3545; color: white; padding: 20px; text-align: center;">
                <h1>ACİL BİLDİRİM</h1>
            </div>
            <div style="padding: 20px; background: #f8f9fa;">
                <p>Sayın {{name}},</p>
                <p>Sistemimiz, <strong>{{amount}} TL</strong> tutarında ödenmemiş faturanız olduğunu tespit etmiştir.</p>
                <p style="color: #dc3545; font-weight: bold;">24 saat içinde ödeme yapmazsanız hesabınız askıya alınacaktır!</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="{{phishUrl}}?token={{token}}" 
                       style="background: #dc3545; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        HEMEN ÖDEME YAP
                    </a>
                </div>
                <p style="font-size: 12px; color: #666;">Bu bir eğitim simülasyonudur. Gerçek bir ödeme isteği değildir.</p>
            </div>
        </div>`
    },
    'password-reset': {
        id: 'password-reset',
        subject: 'Şifre Sıfırlama Talebi - Hesabınızda Şüpheli Aktivite',
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #0066cc; color: white; padding: 20px; text-align: center;">
                <h1>🔐 Güvenlik Bildirimi</h1>
            </div>
            <div style="padding: 20px; background: #f8f9fa;">
                <p>Sayın {{name}},</p>
                <p>Hesabınızda şüpheli aktivite tespit ettik. Güvenliğiniz için şifrenizi sıfırlamanızı öneriyoruz.</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="{{phishUrl}}?token={{token}}" 
                       style="background: #0066cc; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        ŞİFREMİ SIFIRLA
                    </a>
                </div>
                <p style="font-size: 12px; color: #666;">Bu bir eğitim simülasyonudur.</p>
            </div>
        </div>`
    },
    'prize-winner': {
        id: 'prize-winner',
        subject: '🎉 TEBRİKLER! 10.000 TL Kazandınız!',
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #ffd700, #ff8c00); color: #333; padding: 20px; text-align: center;">
                <h1>🎁 ÖDÜL KAZANDINIZ! 🎁</h1>
            </div>
            <div style="padding: 20px; background: #fff; border: 2px solid #ffd700;">
                <p>Sayın {{name}},</p>
                <p>Şanslı çekilişimizde <strong style="color: #ff8c00; font-size: 24px;">10.000 TL</strong> kazandınız!</p>
                <p>Ödülünüzü almak için hemen formu doldurun!</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="{{phishUrl}}?token={{token}}" 
                       style="background: linear-gradient(135deg, #ffd700, #ff8c00); color: #333; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        ÖDÜLÜMÜ AL
                    </a>
                </div>
                <p style="font-size: 12px; color: #666;">Bu bir eğitim simülasyonudur.</p>
            </div>
        </div>`
    }
};

/**
 * Create email transporter
 * Uses Ethereal for testing (free fake SMTP)
 */
async function createTransporter() {
    // Create test account on Ethereal
    const testAccount = await nodemailer.createTestAccount();

    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.ethereal.email',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false,
        auth: {
            user: process.env.SMTP_USER || testAccount.user,
            pass: process.env.SMTP_PASS || testAccount.pass
        }
    });
}

/**
 * Send a phishing simulation email
 */
export async function sendPhishingEmail(options: EmailOptions): Promise<{ messageId: string; previewUrl: string }> {
    const transporter = await createTransporter();

    const info = await transporter.sendMail({
        from: process.env.SMTP_FROM || '"PhishAware Test" <test@phishaware.local>',
        to: options.to,
        subject: options.subject,
        html: options.html
    });

    return {
        messageId: info.messageId,
        previewUrl: nodemailer.getTestMessageUrl(info) as string
    };
}

/**
 * Replace template variables
 */
export function processTemplate(
    template: EmailTemplate,
    variables: Record<string, string>
): EmailTemplate {
    let html = template.html;
    let subject = template.subject;

    for (const [key, value] of Object.entries(variables)) {
        const placeholder = `{{${key}}}`;
        html = html.replace(new RegExp(placeholder, 'g'), value);
        subject = subject.replace(new RegExp(placeholder, 'g'), value);
    }

    return { ...template, html, subject };
}
