@web
Feature: TfL Journey Planner
  As a user of the TfL website
  I want to plan my journey between two locations
  So that I can travel efficiently across London

  Background:
    Given I am on the TfL Journey Planner page

  @smoke @valid-journey
  Scenario: Plan a valid journey between two underground stations
    When I enter "Leicester Square Underground Station" in the From field
    And I select the first autocomplete suggestion for From
    And I enter "Covent Garden Underground Station" in the To field
    And I select the first autocomplete suggestion for To
    And I click the Plan my journey button
    Then I should see journey results

  @walking-cycling
  Scenario: Validate walking and cycling times for a journey
    When I plan a journey from "Leicester Square Underground Station" to "Covent Garden Underground Station"
    Then I should see walking time displayed
    And I should see cycling time displayed

  @edit-preferences
  Scenario: Edit journey preferences to show routes with least walking
    When I plan a journey from "Leicester Square Underground Station" to "Covent Garden Underground Station"
    And I click on Edit preferences
    And I select routes with least walking
    And I click Update journey
    Then I should see updated journey results
    And the journey time should be displayed

  @journey-details
  Scenario: View complete access information at destination
    When I plan a journey from "Leicester Square Underground Station" to "Covent Garden Underground Station"
    And I click on View details
    Then I should see complete access information for "Covent Garden Underground Station"

  @negative @invalid-journey
  Scenario: Verify error handling for invalid journey locations
    When I enter "InvalidLocation123456" in the From field
    And I enter "AnotherInvalidPlace999" in the To field
    And I click the Plan my journey button
    Then I should see an error message for invalid locations

  @negative @empty-fields
  Scenario: Verify validation when no locations are entered
    When I leave the From field empty
    And I leave the To field empty
    And I click the Plan my journey button
    Then I should see validation messages for required fields
