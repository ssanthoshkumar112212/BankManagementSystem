package com.example.bankmanagement.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.bankmanagement.entity.Admin;
import com.example.bankmanagement.entity.BankAccount;
import com.example.bankmanagement.exception.DuplicateAccountNumberException;
import com.example.bankmanagement.exception.ResourceNotFoundException;
import com.example.bankmanagement.repository.AdminRepository;
import com.example.bankmanagement.repository.BankAccountRepository;

@Service
public class BankAccountServiceImpl implements BankAccountService {

	private final BankAccountRepository bankAccountRepository;
	private final AdminRepository adminRepository;

	public BankAccountServiceImpl(
			BankAccountRepository bankAccountRepository,
			AdminRepository adminRepository) {
		this.bankAccountRepository = bankAccountRepository;
		this.adminRepository = adminRepository;
	}

	@Override
	@Transactional
	public BankAccount createAccount(BankAccount account, String adminEmail) {
		var admin = findAdmin(adminEmail);
		if (bankAccountRepository.existsByAdmin_IdAndAccountNumber(admin.getId(), account.getAccountNumber())) {
			throw new DuplicateAccountNumberException(account.getAccountNumber());
		}

		account.setAccountId(null);
		account.setAdmin(admin);
		return bankAccountRepository.save(account);
	}

	@Override
	@Transactional(readOnly = true)
	public List<BankAccount> getAllAccounts(String adminEmail) {
		return bankAccountRepository.findAllByAdmin_Id(findAdmin(adminEmail).getId());
	}

	@Override
	@Transactional(readOnly = true)
	public BankAccount getAccountById(Long accountId, String adminEmail) {
		return findAccount(accountId, adminEmail);
	}

	@Override
	@Transactional
	public BankAccount updateAccount(Long accountId, BankAccount accountDetails, String adminEmail) {
		BankAccount existingAccount = findAccount(accountId, adminEmail);
		Long adminId = existingAccount.getAdmin().getId();

		bankAccountRepository.findByAdmin_IdAndAccountNumber(adminId, accountDetails.getAccountNumber())
				.filter(account -> !account.getAccountId().equals(accountId))
				.ifPresent(account -> {
					throw new DuplicateAccountNumberException(accountDetails.getAccountNumber());
				});

		existingAccount.setAccountHolderName(accountDetails.getAccountHolderName());
		existingAccount.setAccountNumber(accountDetails.getAccountNumber());
		existingAccount.setAccountType(accountDetails.getAccountType());
		existingAccount.setBranchName(accountDetails.getBranchName());
		existingAccount.setBalance(accountDetails.getBalance());
		existingAccount.setOpeningDate(accountDetails.getOpeningDate());

		return bankAccountRepository.save(existingAccount);
	}

	@Override
	@Transactional
	public void deleteAccount(Long accountId, String adminEmail) {
		BankAccount account = findAccount(accountId, adminEmail);
		bankAccountRepository.delete(account);
	}

	private BankAccount findAccount(Long accountId, String adminEmail) {
		return bankAccountRepository.findByAccountIdAndAdmin_Id(accountId, findAdmin(adminEmail).getId())
				.orElseThrow(() -> new ResourceNotFoundException(
						"Bank account not found with ID: " + accountId));
	}

	private Admin findAdmin(String adminEmail) {
		return adminRepository.findByEmail(adminEmail)
				.orElseThrow(() -> new ResourceNotFoundException("Administrator account was not found"));
	}
}
