package com.example.bankmanagement.service;

import java.util.List;

import com.example.bankmanagement.entity.BankAccount;

public interface BankAccountService {

	BankAccount createAccount(BankAccount account, String adminEmail);

	List<BankAccount> getAllAccounts(String adminEmail);

	BankAccount getAccountById(Long accountId, String adminEmail);

	BankAccount updateAccount(Long accountId, BankAccount accountDetails, String adminEmail);

	void deleteAccount(Long accountId, String adminEmail);
}
