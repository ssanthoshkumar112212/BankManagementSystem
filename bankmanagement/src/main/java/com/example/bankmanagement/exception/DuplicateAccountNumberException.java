package com.example.bankmanagement.exception;

public class DuplicateAccountNumberException extends RuntimeException {

	public DuplicateAccountNumberException(String accountNumber) {
		super("An account already exists with account number: " + accountNumber);
	}
}
