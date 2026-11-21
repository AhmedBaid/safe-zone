package com.api.media_service.exception;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import com.api.media_service.storage.StorageException;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void mapsMediaExceptionsToClientResponses() {
        assertThat(handler.notFound(new MediaNotFoundException("missing")).getStatusCode())
                .isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(handler.invalidMedia(new InvalidMediaException("invalid")).getStatusCode())
                .isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(handler.productNotFound(new ProductNotFoundException("product")).getStatusCode())
                .isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(handler.upstreamDown(new UpstreamUnavailableException("down", new RuntimeException())).getStatusCode())
                .isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
        assertThat(handler.storageDown(new StorageException("storage", new RuntimeException())).getStatusCode())
                .isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
        assertThat(handler.fallback(new RuntimeException()).getStatusCode())
                .isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
    }

    @Test
    void handlesMalformedAndInternalMvcErrors() {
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
        ApiError error = new ApiError(java.time.Instant.now(), 400, "Bad Request", "Invalid", null);

        assertThat(error.status()).isEqualTo(400);
        assertThat(error.message()).isEqualTo("Invalid");
    }
}
