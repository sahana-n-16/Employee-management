package com.workfolio.ems.attendance.dto;

import java.util.Map;

public record AttendanceErrorResponse(String message, Map<String, String> fieldErrors) {

    public AttendanceErrorResponse {
        fieldErrors = Map.copyOf(fieldErrors);
    }
}
