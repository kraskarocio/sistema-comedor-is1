package ar.uba.fi.ingsoft1.product_example.common.services;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Optional;

/**
 * Service for handling image operations with Supabase Storage.
 * Manages deletion of images from Supabase when resources are deleted.
 */
@Slf4j
@Service
public class ImageService {

    private final String supabaseUrl;
    private final String supabaseAnonKey;
    private final HttpClient httpClient;
    private static final String BUCKET_NAME = "images";

    public ImageService(
            @Value("${supabase.url}") String supabaseUrl,
            @Value("${supabase.anon-key}") String supabaseAnonKey) {
        this.supabaseUrl = supabaseUrl;
        this.supabaseAnonKey = supabaseAnonKey;
        this.httpClient = HttpClient.newHttpClient();
    }

    /**
     * Deletes an image from Supabase Storage based on its public URL.
     * Extracts the file path from the URL and calls the Supabase delete API.
     *
     * @param publicUrl The public URL of the image from Supabase
     * @return true if deletion was successful or URL was invalid, false if deletion failed
     */
    public boolean deleteImageFromUrl(String publicUrl) {
        if (publicUrl == null || publicUrl.isEmpty()) {
            return true; // No URL to delete
        }

        try {
            // Extract path from Supabase public URL
            // URL format: https://{bucket}.supabase.co/storage/v1/object/public/{bucket}/{path}
            String filePath = extractFilePathFromUrl(publicUrl);
            if (filePath == null || filePath.isEmpty()) {
                log.debug("Could not extract file path from URL: {}", publicUrl);
                return true; // Invalid URL format, skip deletion
            }

            return deleteImage(filePath);
        } catch (Exception e) {
            log.error("Error deleting image from URL: {}", publicUrl, e);
            // Don't throw exception, just log it so resource deletion isn't blocked
            return false;
        }
    }

    /**
     * Deletes an image file from Supabase Storage.
     *
     * @param filePath The path of the file to delete (e.g., "products/abc123.jpg")
     * @return true if deletion was successful, false otherwise
     */
    public boolean deleteImage(String filePath) {
        if (filePath == null || filePath.isEmpty()) {
            return true;
        }

        try {
            String url = String.format("%s/storage/v1/object/%s/%s", supabaseUrl, BUCKET_NAME, filePath);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .method("DELETE", HttpRequest.BodyPublishers.noBody())
                    .header("Authorization", "Bearer " + supabaseAnonKey)
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                log.info("Successfully deleted image: {}", filePath);
                return true;
            } else if (response.statusCode() == 404) {
                log.debug("Image not found (already deleted): {}", filePath);
                return true; // Not found is OK - it's already gone
            } else {
                log.warn("Failed to delete image {}: HTTP {}", filePath, response.statusCode());
                return false;
            }
        } catch (Exception e) {
            log.error("Error deleting image: {}", filePath, e);
            return false;
        }
    }

    /**
     * Extracts the file path from a Supabase public URL.
     * Converts URLs like:
     * https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/file.jpg
     * To: products/file.jpg
     *
     * @param publicUrl The public URL from Supabase
     * @return The file path, or null if extraction fails
     */
    private String extractFilePathFromUrl(String publicUrl) {
        if (publicUrl == null || !publicUrl.contains("/public/")) {
            return null;
        }

        try {
            // Find the "/public/" part and get everything after it
            int publicIndex = publicUrl.indexOf("/public/");
            if (publicIndex == -1) {
                return null;
            }

            // Skip "/public/" (length = 8) and the bucket name
            int startIndex = publicIndex + 8; // length of "/public/"
            if (startIndex >= publicUrl.length()) {
                return null;
            }

            // Skip bucket name (e.g., "images/")
            int bucketEndIndex = publicUrl.indexOf("/", startIndex);
            if (bucketEndIndex == -1) {
                return null;
            }

            // Return everything after the bucket name
            return publicUrl.substring(bucketEndIndex + 1);
        } catch (Exception e) {
            log.error("Error extracting path from URL: {}", publicUrl, e);
            return null;
        }
    }
}
