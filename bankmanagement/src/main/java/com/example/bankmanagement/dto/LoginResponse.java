package com.example.bankmanagement.dto;

public record LoginResponse(String token, String tokenType, AdminDetails admin) {
}
