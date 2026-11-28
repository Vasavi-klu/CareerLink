package com.careerlink.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class RegisterRequest {

    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 50, message = "Username must be between 3 and 50 characters")
    @Pattern(regexp = "^[a-zA-Z0-9_]+$", message = "Username can only contain letters, digits, and underscores (no spaces or special characters)")
    private String username;

    @NotBlank(message = "Email is required")
    @Email(message = "Please provide a valid email address")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 100, message = "Password must be between 8 and 100 characters")
    @Pattern(regexp = "^(?=.*[A-Z]).+$", message = "Password must contain at least one uppercase letter (A-Z)")
    @Pattern(regexp = "^(?=.*[a-z]).+$", message = "Password must contain at least one lowercase letter (a-z)")
    @Pattern(regexp = "^(?=.*\\d).+$", message = "Password must contain at least one digit (0-9)")
    @Pattern(regexp = "^(?=.*[@$!%*?&.#^()_+\\-=\\[\\]{};':\"\\\\|,.<>/?~`]).+$",
             message = "Password must contain at least one special character (e.g. @$!%*?&.)")
    private String password;

    @NotBlank(message = "Role is required")
    @Pattern(regexp = "^(JOB_SEEKER|RECRUITER)$", message = "Role must be either JOB_SEEKER or RECRUITER")
    private String role;

    public RegisterRequest() {}

    public RegisterRequest(String username, String email, String password, String role) {
        this.username = username;
        this.email = email;
        this.password = password;
        this.role = role;
    }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public static RegisterRequestBuilder builder() {
        return new RegisterRequestBuilder();
    }

    public static class RegisterRequestBuilder {
        private String username;
        private String email;
        private String password;
        private String role;

        public RegisterRequestBuilder username(String username) { this.username = username; return this; }
        public RegisterRequestBuilder email(String email) { this.email = email; return this; }
        public RegisterRequestBuilder password(String password) { this.password = password; return this; }
        public RegisterRequestBuilder role(String role) { this.role = role; return this; }

        public RegisterRequest build() {
            return new RegisterRequest(username, email, password, role);
        }
    }
}
