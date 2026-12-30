package com.agridirect.product.config;

import com.agridirect.product.entity.Category;
import com.agridirect.product.entity.Product;
import com.agridirect.product.repository.CategoryRepository;
import com.agridirect.product.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Component
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public DataSeeder(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) {
        Map<String, String[]> genericRenames = Map.of(
                "Organic Sona Masoori Rice", new String[]{"Organic Rice", "Fresh chemical-free organic rice harvested directly from the farm. Soft and fluffy when cooked."},
                "Organic Basmati Rice (Aged)", new String[]{"Basmati Rice", "Long-grain aromatic basmati rice ideal for daily cooking, retailers, and bulk buyers."},
                "Sharbati Golden Wheat", new String[]{"Whole Wheat", "Clean whole wheat grains harvested directly from family farms for fresh flour."},
                "Heirloom Vine Tomatoes", new String[]{"Fresh Tomatoes", "Firm, ripe farm-fresh tomatoes picked daily for homes, stores, and bulk orders."},
                "Crisp Red Onions (Grade A)", new String[]{"Red Onions", "Fresh dry red onions with a long shelf life for home and retail use."},
                "Seedless Green Grapes", new String[]{"Green Grapes", "Sweet, fresh seedless green grapes harvested straight from the orchard."},
                "Unpolished Organic Toor Dal", new String[]{"Toor Dal", "Clean, protein-rich yellow toor dal with no artificial polishing."},
                "Lakadong High-Curcumin Turmeric", new String[]{"Turmeric Powder", "Pure sun-dried turmeric powder with natural color and aroma."}
        );
        productRepository.findAll().forEach(p -> {
            String[] update = genericRenames.get(p.getName());
            if (update != null) {
                p.setName(update[0]);
                p.setDescription(update[1]);
                productRepository.save(p);
            }
        });

        if (categoryRepository.count() > 0) return;

        Category rice = categoryRepository.save(new Category("Rice", "rice", "wheat", "Organic rice, basmati rice, and everyday cooking rice"));
        Category wheat = categoryRepository.save(new Category("Wheat", "wheat", "grain", "Whole grain wheat and fresh milling wheat"));
        Category veggies = categoryRepository.save(new Category("Vegetables", "vegetables", "carrot", "Farm-fresh tomatoes, onions, and seasonal vegetables"));
        Category fruits = categoryRepository.save(new Category("Fruits", "fruits", "apple", "Fresh grapes, mangoes, and seasonal orchard fruits"));
        Category pulses = categoryRepository.save(new Category("Pulses", "pulses", "bean", "Clean lentils, toor dal, moong dal, and chickpeas"));
        Category spices = categoryRepository.save(new Category("Spices", "spices", "flame", "Sun-dried turmeric, pepper, and pure farm spices"));

        if (productRepository.count() > 0) return;

        productRepository.saveAll(List.of(
                build("Organic Rice", "Fresh chemical-free organic rice harvested directly from the farm. Soft and fluffy when cooked.", rice, 1L, "Ramesh Kumar", "Kaveri Organic Farms", "Thanjavur, Tamil Nadu", "85.00", "100.00", true, 4.9, LocalDate.now().minusDays(14), "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80"),
                build("Basmati Rice", "Long-grain aromatic basmati rice ideal for daily cooking, retailers, and bulk buyers.", rice, 1L, "Ramesh Kumar", "Kaveri Organic Farms", "Dehradun, Uttarakhand", "128.00", "250.00", true, 4.8, LocalDate.now().minusDays(20), "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=800&q=80"),
                build("Whole Wheat", "Clean whole wheat grains harvested directly from family farms for fresh flour.", wheat, 2L, "Lakshmi Devi", "Sahyadri Fresh Orchards", "Sehore, Madhya Pradesh", "44.00", "300.00", false, 4.7, LocalDate.now().minusDays(10), "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80"),
                build("Fresh Tomatoes", "Firm, ripe farm-fresh tomatoes picked daily for homes, stores, and bulk orders.", veggies, 2L, "Lakshmi Devi", "Sahyadri Fresh Orchards", "Nashik, Maharashtra", "32.00", "180.00", true, 4.8, LocalDate.now().minusDays(1), "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=800&q=80"),
                build("Red Onions", "Fresh dry red onions with a long shelf life for home and retail use.", veggies, 2L, "Lakshmi Devi", "Sahyadri Fresh Orchards", "Lasalgaon, Maharashtra", "28.00", "500.00", false, 4.6, LocalDate.now().minusDays(4), "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80"),
                build("Green Grapes", "Sweet, fresh seedless green grapes harvested straight from the orchard.", fruits, 2L, "Lakshmi Devi", "Sahyadri Fresh Orchards", "Nashik, Maharashtra", "95.00", "120.00", true, 4.9, LocalDate.now().minusDays(2), "https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=800&q=80"),
                build("Toor Dal", "Clean, protein-rich yellow toor dal with no artificial polishing.", pulses, 1L, "Ramesh Kumar", "Kaveri Organic Farms", "Gulbarga, Karnataka", "145.00", "150.00", true, 4.8, LocalDate.now().minusDays(18), "https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=800&q=80"),
                build("Turmeric Powder", "Pure sun-dried turmeric powder with natural color and aroma.", spices, 1L, "Ramesh Kumar", "Kaveri Organic Farms", "Erode, Tamil Nadu", "210.00", "60.00", true, 5.0, LocalDate.now().minusDays(30), "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=800&q=80")
        ));
    }

    private Product build(String name, String desc, Category cat, Long farmerId, String farmerName,
                          String farmName, String origin, String price, String stock, boolean organic,
                          double rating, LocalDate harvestDate, String img) {
        Product p = new Product();
        p.setName(name);
        p.setDescription(desc);
        p.setCategory(cat);
        p.setFarmerId(farmerId);
        p.setFarmerName(farmerName);
        p.setFarmName(farmName);
        p.setOrigin(origin);
        p.setPricePerKg(new BigDecimal(price));
        p.setUnit("kg");
        p.setAvailableStockKg(new BigDecimal(stock));
        p.setMinOrderKg(BigDecimal.ONE);
        p.setOrganic(organic);
        p.setRating(rating);
        p.setHarvestDate(harvestDate);
        p.setImageUrl(img);
        p.setActive(true);
        return p;
    }
}
