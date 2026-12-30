package com.agridirect.farmer.dto;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public final class FarmerDtos {

    private FarmerDtos() {
    }

    public record ProfileUpsertRequest(
            @NotBlank(message = "Farm name is required")
            String farmName,
            String ownerName,
            String phone,
            String location,
            String state,
            Double farmSizeAcres,
            String farmingPractice,
            String certification,
            String bio,
            String upiId
    ) {
    }

    public record SalesDashboardResponse(
            Long farmerId,
            String farmName,
            boolean verified,
            BigDecimal totalRevenue,
            long totalOrders,
            BigDecimal totalKgSold,
            long activeListings,
            long lowStockCount,
            BigDecimal inventoryValue,
            List<Map<String, Object>> revenueByCategory,
            List<Map<String, Object>> recentOrders
    ) {
    }
}
