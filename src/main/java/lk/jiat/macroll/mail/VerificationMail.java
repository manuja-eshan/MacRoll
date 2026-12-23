package lk.jiat.macroll.mail;

import io.rocketbase.mail.model.HtmlTextEmail;
import jakarta.mail.Message;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.InternetAddress;
import lk.jiat.macroll.util.Env;

public class VerificationMail extends Mailable{
    private final String to;
    private final String verificationCode;

    public VerificationMail(String to, String verificationCode) {
        this.to = to;
        this.verificationCode = verificationCode;
    }

    @Override
    public void build(Message message) throws MessagingException {
        message.setRecipient(Message.RecipientType.TO, new InternetAddress(to));
        message.setSubject("Email Verification Code - " + Env.get("app.name"));


        String appURL = Env.get("app.url");
        String verifyURL = appURL + "/verify-account.html?email=" + to + "&verificationCode=" + verificationCode;

        HtmlTextEmail htmlTextEmail = getEmailTemplateBuilder()
                .header()
                .logo("https://i.ibb.co/JFFTQDmk/logo.png").logoHeight(50).and()
                .text("VERIFY YOUR ACCOUNT").h1().center().and()
                .text("Welcome to the community, " + to).center().and()
                .text("Please confirm your email address to get full access to MacRoll.").center().and()
                .html("<div style='margin: 20px auto; width: fit-content; border: 2px solid #000; padding: 15px 30px; font-size: 24px; font-weight: bold; letter-spacing: 5px; text-align: center; color: #000; background-color: #fff;'>"
                        + verificationCode +
                        "</div>").and()
                .html("<div style='text-align: center; margin: 20px 0;'>" +
                        "<a href='" + verifyURL + "' style='background-color: #000000; color: #ffffff; padding: 15px 40px; text-decoration: none; font-weight: bold; text-transform: uppercase; font-size: 14px; display: inline-block; border: 1px solid #000;'>" +
                        "VERIFY EMAIL &rarr;" +
                        "</a>" +
                        "</div>").and()

                .text("If the button above doesn't work, copy and paste this link into your browser:").center().and()
                .html("<div style='text-align: center; margin-top: 10px; word-break: break-all;'><a href=\"" + verifyURL + "\" style='color: #555; font-size: 12px; text-decoration: underline;'>" + verifyURL + "</a></div>").and()
                .copyright(Env.get("app.name")).url(appURL).suffix(". All Rights Reserved.").and()
                .build();


        message.setContent(htmlTextEmail.getHtml(), "text/html; charset=utf-8");
    }
}
