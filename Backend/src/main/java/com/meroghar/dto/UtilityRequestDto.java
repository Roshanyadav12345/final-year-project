package com.meroghar.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class UtilityRequestDto {
    private BigDecimal electricity;
    private BigDecimal water;
    private BigDecimal internet;
    private BigDecimal others;
}
