package com.api.product.exception;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.context.request.ServletWebRequest;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void mapsNotFoundAndFallbackResponses() {
        assertThat(handler.notFound(new ProductNotFoundException("missing")).getStatusCode())
                .isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(handler.fallback(new RuntimeException()).getStatusCode())
                .isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
    }

    @Test
    void handlesBuiltInInternalMvcError() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        MockHttpServletResponse response = new MockHttpServletResponse();
        ServletWebRequest webRequest = new ServletWebRequest(request, response);

        assertThat(handler.handleExceptionInternal(
                new RuntimeException(), null, new HttpHeaders(),
                HttpStatusCode.valueOf(405), webRequest).getStatusCode())
                .isEqualTo(HttpStatus.METHOD_NOT_ALLOWED);
    }

    @Test
    void apiErrorRecordStoresResponseData() {
        ApiError error = new ApiError(java.time.Instant.now(), 404, "Not Found", "Missing", null);

        assertThat(error.status()).isEqualTo(404);
        assertThat(error.message()).isEqualTo("Missing");
    }
}
