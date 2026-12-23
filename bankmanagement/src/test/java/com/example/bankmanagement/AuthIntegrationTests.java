package com.example.bankmanagement;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import com.example.bankmanagement.bootstrap.AdminBootstrap;
import com.example.bankmanagement.entity.BankAccount;
import com.example.bankmanagement.repository.AdminRepository;
import com.example.bankmanagement.repository.BankAccountRepository;

import java.time.LocalDate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthIntegrationTests {

	private static final String EMAIL = "admin@example.com";
	private static final String PASSWORD = "test-admin-password";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private AdminRepository adminRepository;

	@Autowired
	private BankAccountRepository bankAccountRepository;

	@Autowired
	private AdminBootstrap adminBootstrap;

	@Autowired
	private ObjectMapper objectMapper;

	@BeforeEach
	void resetTestDataAndBootstrapAdmin() {
		bankAccountRepository.deleteAll();
		adminRepository.deleteAll();
		adminBootstrap.run(new DefaultApplicationArguments());
		adminRepository.findByEmail(EMAIL).orElseThrow(
				() -> new AssertionError("The test admin was not created by the startup bootstrap"));
	}

	@Test
	void startupBootstrapDoesNotCreateAnotherAdminOnRestart() {
		adminBootstrap.run(new DefaultApplicationArguments());
		assertEquals(1, adminRepository.count());
	}

	@Test
	void validLoginReturnsTokenAndAdminDetails() throws Exception {
		mockMvc.perform(post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content(loginBody(EMAIL, PASSWORD)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.token").isNotEmpty())
				.andExpect(jsonPath("$.tokenType").value("Bearer"))
				.andExpect(jsonPath("$.admin.email").value(EMAIL))
				.andExpect(jsonPath("$.admin.name").value("Test Admin"));
		String storedHash = adminRepository.findByEmail(EMAIL).orElseThrow().getPasswordHash();
		assertTrue(storedHash.startsWith("$2"));
		assertNotEquals(PASSWORD, storedHash);
	}

	@Test
	void registrationRejectsDuplicateEmailAndReturnsNoPasswordData() throws Exception {
		String registrationBody = """
				{
				  "fullName": "Second Admin",
				  "email": "second@example.com",
				  "password": "second-admin-password",
				  "confirmPassword": "second-admin-password"
				}
				""";

		mockMvc.perform(post("/api/admin/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(registrationBody))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.email").value("second@example.com"))
				.andExpect(jsonPath("$.name").value("Second Admin"))
				.andExpect(jsonPath("$.password").doesNotExist())
				.andExpect(jsonPath("$.passwordHash").doesNotExist());

		String storedHash = adminRepository.findByEmail("second@example.com").orElseThrow().getPasswordHash();
		assertTrue(storedHash.startsWith("$2"));
		assertNotEquals("second-admin-password", storedHash);

		mockMvc.perform(post("/api/admin/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(registrationBody))
				.andExpect(status().isConflict());
	}

	@Test
	void registrationRequiresValidFieldsAndMatchingPasswords() throws Exception {
		mockMvc.perform(post("/api/admin/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"fullName":"Valid Name","email":"valid@example.com","password":"valid-admin-password","confirmPassword":"different-password"}
								"""))
				.andExpect(status().isBadRequest());
		mockMvc.perform(post("/api/admin/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"fullName":" ","email":"not-an-email","password":"short","confirmPassword":"short"}
								"""))
				.andExpect(status().isBadRequest());
	}

	@Test
	void firstRegistrationWorksWithoutBootstrapCredentials() throws Exception {
		adminRepository.deleteAll();
		mockMvc.perform(post("/api/admin/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"fullName":"First Admin","email":"first@example.com","password":"first-admin-password","confirmPassword":"first-admin-password"}
								"""))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.email").value("first@example.com"));
		assertEquals(1, adminRepository.count());
	}

	@Test
	void legacyUnownedAccountsAreAssignedToTheEarliestAdmin() throws Exception {
		BankAccount legacyAccount = new BankAccount();
		legacyAccount.setAccountHolderName("Existing Customer");
		legacyAccount.setAccountNumber("LEGACY-ACCOUNT-1");
		legacyAccount.setAccountType("Savings");
		legacyAccount.setBranchName("Central");
		legacyAccount.setBalance(500.0);
		legacyAccount.setOpeningDate(LocalDate.of(2024, 1, 1));
		legacyAccount = bankAccountRepository.saveAndFlush(legacyAccount);
		long legacyAccountId = legacyAccount.getAccountId();

		mockMvc.perform(post("/api/admin/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"fullName":"Later Admin","email":"later@example.com","password":"later-admin-password","confirmPassword":"later-admin-password"}
								"""))
				.andExpect(status().isCreated());

		mockMvc.perform(get("/api/accounts/" + legacyAccountId)
						.header("Authorization", "Bearer " + loginAndReadToken()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.accountHolderName").value("Existing Customer"))
				.andExpect(jsonPath("$.admin").doesNotExist());
		String laterAdminToken = loginAndReadToken("later@example.com", "later-admin-password");
		mockMvc.perform(get("/api/accounts").header("Authorization", "Bearer " + laterAdminToken))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$").isEmpty());
	}

	@Test
	void profileAndPasswordCanOnlyBeChangedWithValidCredentials() throws Exception {
		String token = loginAndReadToken();
		mockMvc.perform(put("/api/admin/profile")
						.header("Authorization", "Bearer " + token)
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"fullName\":\"Updated Admin\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.name").value("Updated Admin"))
				.andExpect(jsonPath("$.email").value(EMAIL))
				.andExpect(jsonPath("$.passwordHash").doesNotExist());

		mockMvc.perform(put("/api/admin/password")
						.header("Authorization", "Bearer " + token)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"currentPassword":"incorrect","newPassword":"new-test-password","confirmPassword":"new-test-password"}
								"""))
				.andExpect(status().isUnauthorized());

		mockMvc.perform(put("/api/admin/password")
						.header("Authorization", "Bearer " + token)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"currentPassword":"test-admin-password","newPassword":"new-test-password","confirmPassword":"different-password"}
								"""))
				.andExpect(status().isBadRequest());

		mockMvc.perform(put("/api/admin/password")
						.header("Authorization", "Bearer " + token)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"currentPassword":"test-admin-password","newPassword":"new-test-password","confirmPassword":"new-test-password"}
								"""))
				.andExpect(status().isNoContent());

		mockMvc.perform(post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content(loginBody(EMAIL, "test-admin-password")))
				.andExpect(status().isUnauthorized());
		mockMvc.perform(post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content(loginBody(EMAIL, "new-test-password")))
				.andExpect(status().isOk());
	}

	@Test
	void invalidLoginReturnsUnauthorized() throws Exception {
		mockMvc.perform(post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content(loginBody(EMAIL, "incorrect-password")))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void accountCrudRequiresTokenAndWorksWithValidToken() throws Exception {
		mockMvc.perform(get("/api/accounts"))
				.andExpect(status().isUnauthorized());
		mockMvc.perform(get("/api/accounts").header("Authorization", "Bearer invalid-token"))
				.andExpect(status().isUnauthorized());

		String token = loginAndReadToken();
		String accountBody = """
				{
				  "accountHolderName": "Test Customer",
				  "accountNumber": "AUTH-TEST-1001",
				  "accountType": "Savings",
				  "branchName": "Central",
				  "balance": 1250.50,
				  "openingDate": "2025-01-15"
				}
				""";

		MvcResult createResult = mockMvc.perform(post("/api/accounts")
						.header("Authorization", "Bearer " + token)
						.contentType(MediaType.APPLICATION_JSON)
						.content(accountBody))
				.andExpect(status().isCreated())
				.andReturn();
		long accountId = objectMapper.readTree(createResult.getResponse().getContentAsString())
				.get("accountId").asLong();

		mockMvc.perform(get("/api/accounts/" + accountId)
						.header("Authorization", "Bearer " + token))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.accountHolderName").value("Test Customer"));

		mockMvc.perform(get("/api/accounts").header("Authorization", "Bearer " + token))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].accountHolderName").value("Test Customer"));

		String secondAdminBody = """
				{
				  "fullName": "Another Admin",
				  "email": "another@example.com",
				  "password": "another-admin-password",
				  "confirmPassword": "another-admin-password"
				}
				""";
		mockMvc.perform(post("/api/admin/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(secondAdminBody))
				.andExpect(status().isCreated());
		String secondAdminToken = loginAndReadToken("another@example.com", "another-admin-password");
		mockMvc.perform(get("/api/accounts").header("Authorization", "Bearer " + secondAdminToken))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$").isEmpty());
		mockMvc.perform(get("/api/accounts/" + accountId)
						.header("Authorization", "Bearer " + secondAdminToken))
				.andExpect(status().isNotFound());
		mockMvc.perform(put("/api/accounts/" + accountId)
						.header("Authorization", "Bearer " + secondAdminToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content(accountBody))
				.andExpect(status().isNotFound());
		mockMvc.perform(delete("/api/accounts/" + accountId)
						.header("Authorization", "Bearer " + secondAdminToken))
				.andExpect(status().isNotFound());

		mockMvc.perform(put("/api/accounts/" + accountId)
						.header("Authorization", "Bearer " + token)
						.contentType(MediaType.APPLICATION_JSON)
						.content(accountBody.replace("Test Customer", "Updated Customer")))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.accountHolderName").value("Updated Customer"));

		mockMvc.perform(delete("/api/accounts/" + accountId)
						.header("Authorization", "Bearer " + token))
				.andExpect(status().isNoContent());
	}

	private String loginAndReadToken() throws Exception {
		return loginAndReadToken(EMAIL, PASSWORD);
	}

	private String loginAndReadToken(String email, String password) throws Exception {
		MvcResult result = mockMvc.perform(post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content(loginBody(email, password)))
				.andExpect(status().isOk())
				.andReturn();
		JsonNode body = objectMapper.readTree(result.getResponse().getContentAsString());
		return body.get("token").asText();
	}

	private String loginBody(String email, String password) {
		return "{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}";
	}
}
