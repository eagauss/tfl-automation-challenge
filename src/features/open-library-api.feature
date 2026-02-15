@api
Feature: Open Library API
  As a client of the Open Library API
  I want to retrieve book information by ISBN and LCCN
  So that I can access bibliographic data and cover images

  Background:
    Given the Open Library API is available

  @smoke @api-response
  Scenario: Verify API response for valid book identifiers
    When I send a GET request to the books endpoint with bibkeys "ISBN:0201558025,LCCN:93005405,ISBN:1583762027"
    Then the response status code should be 200
    And the response time should be less than 3000 ms
    And the response should contain 3 results
    And the response format should be JSON

  @api-data-validation
  Scenario: Verify book data structure and content
    When I send a GET request to the books endpoint with bibkeys "ISBN:0201558025,LCCN:93005405,ISBN:1583762027"
    Then each result should have required fields
    And each result should have a valid thumbnail URL
    And the book data should match expected values

  @image-validation
  Scenario: Verify and compare thumbnail images
    When I send a GET request to the books endpoint with bibkeys "ISBN:0201558025,LCCN:93005405,ISBN:1583762027"
    And I download all thumbnail images
    Then the downloaded images should be valid PNG or JPEG files
    And the images should match the stored baseline images

  @negative @invalid-bibkey
  Scenario: Verify API response for invalid book identifiers
    When I send a GET request to the books endpoint with bibkeys "ISBN:INVALIDISBN"
    Then the response status code should be 200
    And the response should contain 0 results

  @performance
  Scenario: Verify API performance for multiple requests
    When I send 10 concurrent GET requests to the books endpoint
    Then all responses should be successful
    And the average response time should be less than 2000 ms
