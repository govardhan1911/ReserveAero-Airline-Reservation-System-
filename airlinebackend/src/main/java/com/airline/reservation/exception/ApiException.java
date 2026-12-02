package com.airline.reservation.exception;

import org.springframework.http.HttpStatus;

/** A business rule failure that is sent to the client with the given status. */
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() { return status; }
}
