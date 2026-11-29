package in.harashish.folios;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class FoliosApiApplication {

	public static void main(String[] args) {
		SpringApplication.run(FoliosApiApplication.class, args);
	}

}
