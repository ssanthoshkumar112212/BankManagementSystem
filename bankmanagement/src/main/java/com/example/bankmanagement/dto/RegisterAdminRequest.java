package com.example.bankmanagement.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterAdminRequest(
		@NotBlank @Size(min = 2, max = 100) String fullName,
		@NotBlank @Email @Size(max = 254) String email,
		@NotBlank @Size(min = 12) String password,
		@NotBlank String confirmPassword) {
}
