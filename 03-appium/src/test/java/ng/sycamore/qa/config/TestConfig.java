package ng.sycamore.qa.config;

import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;

public final class TestConfig {
    private final Properties properties = new Properties();

    public TestConfig() {
        try (InputStream in = TestConfig.class.getResourceAsStream("/config.properties")) {
            if (in == null) throw new IllegalStateException("config.properties is missing");
            properties.load(in);
        } catch (IOException e) {
            throw new IllegalStateException("Unable to read config.properties", e);
        }
    }

    public String get(String key) {
        String value = System.getProperty(key, properties.getProperty(key));
        if (value == null || value.isBlank()) throw new IllegalArgumentException("Missing config: " + key);
        return value;
    }
    public long waitSeconds() { return Long.parseLong(get("wait.seconds")); }
}
