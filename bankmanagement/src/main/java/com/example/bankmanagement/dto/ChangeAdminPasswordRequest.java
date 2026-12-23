package com.example.bankmanagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChangeAdminPasswordRequest(
		@NotBlank String currentPassword,
		@NotBlank @Size(min = 12) String newPassword,
		@NotBlank String confirmPassword) {
}
