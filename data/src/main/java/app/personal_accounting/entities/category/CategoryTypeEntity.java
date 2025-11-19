package app.personal_accounting.entities.category;

import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Entity
@Table(name = "category_types")
public class CategoryTypeEntity {
    @Id
    @Column(length = 20)
    private String code;

    @Column(nullable = false, length = 100)
    private String name;
}
