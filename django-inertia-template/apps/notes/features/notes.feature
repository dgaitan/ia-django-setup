Feature: Personal notes
  As a registered user
  I want to keep private notes
  So that I can remember things without anyone else seeing them

  Background:
    Given a registered user "ana"
    And a registered user "beto"

  Scenario: Anonymous visitors are sent to the login page
    When an anonymous visitor opens the notes page
    Then I am redirected to a path starting with "/login/"

  Scenario: A user only sees their own notes
    Given "ana" has a note titled "Groceries"
    And "beto" has a note titled "Secret plans"
    And I am logged in as "ana"
    When I open the notes page
    Then I see the Inertia component "Notes/Index"
    And the notes list contains "Groceries"
    And the notes list does not contain "Secret plans"

  Scenario: The notes page only exposes whitelisted fields
    Given "ana" has a note titled "Groceries"
    And I am logged in as "ana"
    When I open the notes page
    Then each note exposes only the fields "id, title, body, created_at"

  Scenario: Creating a note
    Given I am logged in as "ana"
    When I create a note titled "Buy milk" with body "Two litres"
    Then I am redirected to "/notes/"
    And "ana" has 1 note
    And "ana" has a note titled "Buy milk"

  Scenario: A title made only of spaces is rejected
    Given I am logged in as "ana"
    When I create a note titled "   "
    Then the form shows an error on "title"
    And "ana" has 0 notes

  Scenario: A note without a title field is rejected
    Given I am logged in as "ana"
    When I submit a note without a title
    Then the form shows an error on "title"
    And "ana" has 0 notes

  Scenario: Users cannot exceed the notes limit
    Given the limit of notes per user is 1
    And "ana" has a note titled "First"
    And I am logged in as "ana"
    When I create a note titled "Second"
    Then the form shows an error on "__all__"
    And "ana" has 1 note

  Scenario: Deleting my own note
    Given "ana" has a note titled "Old news"
    And I am logged in as "ana"
    When I delete the note titled "Old news"
    Then I am redirected to "/notes/"
    And "ana" has 0 notes

  Scenario: Nobody can delete someone else's note
    Given "beto" has a note titled "Secret plans"
    And I am logged in as "ana"
    When I delete the note titled "Secret plans"
    Then the response status is 404
    And "beto" has a note titled "Secret plans"
