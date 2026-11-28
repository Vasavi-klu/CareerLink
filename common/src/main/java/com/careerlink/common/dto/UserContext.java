package com.careerlink.common.dto;

public class UserContext {
    private Long userId;
    private String username;
    private String email;
    private String role;

    public UserContext() {}

    public UserContext(Long userId, String username, String email, String role) {
        this.userId = userId;
        this.username = username;
        this.email = email;
        this.role = role;
    }

    public static UserContextBuilder builder() {
        return new UserContextBuilder();
    }

    public static class UserContextBuilder {
        private Long userId;
        private String username;
        private String email;
        private String role;

        public UserContextBuilder userId(Long userId) { this.userId = userId; return this; }
        public UserContextBuilder username(String username) { this.username = username; return this; }
        public UserContextBuilder email(String email) { this.email = email; return this; }
        public UserContextBuilder role(String role) { this.role = role; return this; }

        public UserContext build() {
            return new UserContext(userId, username, email, role);
        }
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
}
