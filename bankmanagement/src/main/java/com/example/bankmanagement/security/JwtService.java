package com.example.bankmanagement.security;

import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;

@Service
public class JwtService {

	private final SecretKey signingKey;
	private final Duration tokenLifetime;

	public JwtService(
			@Value("${app.jwt.secret-base64:}") String secretBase64,
			@Value("${app.jwt.expiration:30m}") Duration tokenLifetime) {
		if (secretBase64.isBlank()) {
			throw new IllegalStateException("JWT_SECRET_BASE64 must be configured");
		}

		byte[] keyBytes;
		try {
			keyBytes = Base64.getDecoder().decode(secretBase64);
		} catch (IllegalArgumentException exception) {
			throw new IllegalStateException("JWT_SECRET_BASE64 must be valid Base64", exception);
		}
		if (keyBytes.length < 32) {
			throw new IllegalStateException("JWT_SECRET_BASE64 must decode to at least 32 bytes");
		}
		if (tokenLifetime.isZero() || tokenLifetime.isNegative()) {
			throw new IllegalStateException("JWT expiration must be a positive duration");
		}

		this.signingKey = new SecretKeySpec(keyBytes, "HmacSHA256");
		this.tokenLifetime = tokenLifetime;
	}

	public String generateToken(String email) {
		Instant issuedAt = Instant.now();
		return Jwts.builder()
				.subject(email)
				.issuedAt(Date.from(issuedAt))
				.expiration(Date.from(issuedAt.plus(tokenLifetime)))
				.signWith(signingKey)
				.compact();
	}

	public String extractSubject(String token) {
		return parseClaims(token).getSubject();
	}

	public boolean isValid(String token) {
		try {
			Claims claims = parseClaims(token);
			return claims.getSubject() != null && !claims.getSubject().isBlank();
		} catch (JwtException | IllegalArgumentException exception) {
			return false;
		}
	}

	private Claims parseClaims(String token) {
		return Jwts.parser()
				.verifyWith(signingKey)
				.build()
				.parseSignedClaims(token)
				.getPayload();
	}
}
