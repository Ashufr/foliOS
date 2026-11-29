package in.harashish.folios.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Lets the Vercel site (and localhost:3000 in dev) call /api/** from the browser. */
@Configuration
public class WebConfig implements WebMvcConfigurer {

	private final FoliosProperties props;

	public WebConfig(FoliosProperties props) {
		this.props = props;
	}

	@Override
	public void addCorsMappings(CorsRegistry registry) {
		registry.addMapping("/api/**")
			.allowedOrigins(props.cors().allowedOrigins().toArray(String[]::new))
			.allowedMethods("POST", "OPTIONS")
			.allowedHeaders("Content-Type", "Accept")
			.maxAge(3600);
	}

}
