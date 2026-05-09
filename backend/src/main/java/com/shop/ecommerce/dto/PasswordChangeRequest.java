package com.shop.ecommerce.dto;

public class PasswordChangeRequest {
    private String currentPassword;
    private String newPassword;
    private String accessToken;

    public PasswordChangeRequest() {}

    public PasswordChangeRequest(String currentPassword, String newPassword, String accessToken) {
        this.currentPassword = currentPassword;
        this.newPassword = newPassword;
        this.accessToken = accessToken;
    }

    public String getCurrentPassword() {
        return currentPassword;
    }

    public void setCurrentPassword(String currentPassword) {
        this.currentPassword = currentPassword;
    }

    public String getNewPassword() {
        return newPassword;
    }

    public void setNewPassword(String newPassword) {
        this.newPassword = newPassword;
    }

    public String getAccessToken() {
        return accessToken;
    }

    public void setAccessToken(String accessToken) {
        this.accessToken = accessToken;
    }
}
