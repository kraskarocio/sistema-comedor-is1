package ar.uba.fi.ingsoft1.product_example.common.EmailService.emails;

public abstract class EmailContent {
    final String email;
    final String link;
    
    public EmailContent(String email, String link) {
        this.email = email;
        this.link = link;
    }
    public abstract String getContent();
    public abstract String getSubject();
    public String getEmail() {
        return email;
    }
}