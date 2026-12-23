package com.example.bankmanagement.exception;

public class EmailAlreadyRegisteredException extends RuntimeException {

	public EmailAlreadyRegisteredException(String email) {
		super("An administrator with email " + email + " is already registered");
	}
}
