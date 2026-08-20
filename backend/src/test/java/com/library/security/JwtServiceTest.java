package com.library.security;

import com.library.entity.Role;
import com.library.entity.RoleType;
import com.library.entity.User;
import com.library.entity.UserStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.HashMap;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secretKey", "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970");
        ReflectionTestUtils.setField(jwtService, "jwtExpiration", 3600000L);
        ReflectionTestUtils.setField(jwtService, "refreshExpiration", 604800000L);
    }

    @Test
    void testTokenGenerationAndValidation() {
        Role role = Role.builder().name(RoleType.LIBRARIAN).build();
        User user = User.builder()
                .id(1L)
                .email("test@library.com")
                .firstName("Test")
                .lastName("User")
                .role(role)
                .status(UserStatus.ACTIVE)
                .build();
        CustomUserDetails userDetails = new CustomUserDetails(user);

        String token = jwtService.generateToken(userDetails, new HashMap<>());
        assertNotNull(token);

        String username = jwtService.extractUsername(token);
        assertEquals("test@library.com", username);
        assertTrue(jwtService.isTokenValid(token, userDetails));
    }
}
