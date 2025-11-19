package ar.uba.fi.ingsoft1.product_example.common.services;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ImageServiceTest {

    private ImageService imageService;
    private ImageService spyService;

    @BeforeEach
    void setUp() {
        imageService = new ImageService("http://dummy", "dummy");
        spyService = spy(imageService);
    }

    @Test
    void deleteImageFromUrl_nullOrEmptyUrl_returnsTrue() {
        assertTrue(spyService.deleteImageFromUrl(null));
        assertTrue(spyService.deleteImageFromUrl(""));
    }

    @Test
    void deleteImageFromUrl_invalidUrl_returnsTrue() {
        assertTrue(spyService.deleteImageFromUrl("https://abc.supabase.co/no-public/images/img.jpg"));
    }

    @Test
    void deleteImageFromUrl_callsDeleteImage() {
        String url = "https://abc.supabase.co/storage/v1/object/public/images/products/img.jpg";
        doReturn(true).when(spyService).deleteImage("products/img.jpg");

        boolean result = spyService.deleteImageFromUrl(url);
        assertTrue(result);

        verify(spyService).deleteImage("products/img.jpg");
    }

    @Test
    void deleteImageFromUrl_deleteImageFails_returnsFalse() {
        String url = "https://abc.supabase.co/storage/v1/object/public/images/products/img.jpg";
        doReturn(false).when(spyService).deleteImage("products/img.jpg");

        boolean result = spyService.deleteImageFromUrl(url);
        assertFalse(result);
    }

    @Test
    void deleteImage_nullOrEmpty_returnsTrue() {
        assertTrue(spyService.deleteImage(null));
        assertTrue(spyService.deleteImage(""));
    }

		@Test
		void deleteImage_httpError_returnsFalse() throws Exception {
				ImageService service = new ImageService("http://dummy", "dummy");

				var mockClient = mock(java.net.http.HttpClient.class);
				when(mockClient.send(any(), any())).thenThrow(new RuntimeException("HTTP failed"));

				var field = ImageService.class.getDeclaredField("httpClient");
				field.setAccessible(true);
				field.set(service, mockClient);

				boolean result = service.deleteImage("products/img.jpg");

				assertFalse(result);
		}

		@Test
		void deleteImage_httpStatus404_returnsTrue() throws Exception {
				ImageService service = new ImageService("http://dummy", "dummy");
				var mockClient = mock(java.net.http.HttpClient.class);
				var mockResponse = mock(java.net.http.HttpResponse.class);
				when(mockResponse.statusCode()).thenReturn(404);
				when(mockClient.send(any(), any())).thenReturn(mockResponse);

				var field = ImageService.class.getDeclaredField("httpClient");
				field.setAccessible(true);
				field.set(service, mockClient);

				assertTrue(service.deleteImage("products/img.jpg"));
		}

		@Test
		void deleteImage_httpStatusOther_returnsFalse() throws Exception {
				ImageService service = new ImageService("http://dummy", "dummy");
				var mockClient = mock(java.net.http.HttpClient.class);
				var mockResponse = mock(java.net.http.HttpResponse.class);
				when(mockResponse.statusCode()).thenReturn(500);
				when(mockClient.send(any(), any())).thenReturn(mockResponse);

				var field = ImageService.class.getDeclaredField("httpClient");
				field.setAccessible(true);
				field.set(service, mockClient);

				assertFalse(service.deleteImage("products/img.jpg"));
		}

		@Test
		void deleteImageFromUrl_publicButNoBucket_returnsTrue() {
				String url = "https://abc.supabase.co/storage/v1/object/public/"; // sin bucket
				assertTrue(spyService.deleteImageFromUrl(url));
		}
}
