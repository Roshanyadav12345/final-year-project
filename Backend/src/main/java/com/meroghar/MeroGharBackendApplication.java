package com.meroghar;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class MeroGharBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(MeroGharBackendApplication.class, args);
	}

}
