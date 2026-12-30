package com.agridirect.farmer.config;

import com.agridirect.farmer.entity.FarmerProfile;
import com.agridirect.farmer.repository.FarmerProfileRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final FarmerProfileRepository repository;

    public DataSeeder(FarmerProfileRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        repository.findAll().forEach(f -> {
            if (f.getCertification() != null && f.getCertification().contains("#")) {
                f.setCertification(f.getCertification().replace("#", ""));
                repository.save(f);
            }
        });
        if (repository.count() > 0) return;

        FarmerProfile f1 = new FarmerProfile();
        f1.setUserId(1L);
        f1.setFarmName("Kaveri Organic Farms");
        f1.setOwnerName("Ramesh Kumar");
        f1.setEmail("ramesh@agridirect.in");
        f1.setPhone("+91-9876543210");
        f1.setLocation("Thanjavur");
        f1.setState("Tamil Nadu");
        f1.setFarmSizeAcres(18.5);
        f1.setFarmingPractice("ORGANIC");
        f1.setCertification("NPOP India Organic TN-4481");
        f1.setBio("Third-generation delta farmer cultivating heirloom organic rice varieties, pulses, and cold-pressed oils using natural compost and zero synthetic pesticides.");
        f1.setUpiId("ramesh.kaveri@upi");
        f1.setVerified(true);
        f1.setRating(4.9);
        f1.setTotalSales(new BigDecimal("42500.00"));
        f1.setTotalOrders(14);

        FarmerProfile f2 = new FarmerProfile();
        f2.setUserId(2L);
        f2.setFarmName("Sahyadri Fresh Orchards");
        f2.setOwnerName("Lakshmi Devi");
        f2.setEmail("lakshmi@agridirect.in");
        f2.setPhone("+91-9876543211");
        f2.setLocation("Nashik");
        f2.setState("Maharashtra");
        f2.setFarmSizeAcres(12.0);
        f2.setFarmingPractice("NATURAL");
        f2.setCertification("PGS-India Green Certified");
        f2.setBio("Sun-ripened table grapes, crisp seasonal vegetables, wheat, and aromatic spices shipped straight from our Nashik valley harvest.");
        f2.setUpiId("lakshmi.sahyadri@upi");
        f2.setVerified(true);
        f2.setRating(4.8);
        f2.setTotalSales(new BigDecimal("28900.00"));
        f2.setTotalOrders(11);

        repository.saveAll(List.of(f1, f2));
    }
}
