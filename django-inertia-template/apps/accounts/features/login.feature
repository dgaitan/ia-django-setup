Feature: Signing in and out
  As a registered user
  I want to sign in and out
  So that my notes stay private

  Background:
    Given a registered user "ana"

  Scenario: The login page is available to visitors
    When I open the login page
    Then I see the Inertia component "Auth/Login"

  Scenario: Signing in with valid credentials
    When I sign in as "ana" with the right password
    Then I am redirected to "/notes/"

  Scenario: Signing in with a wrong password
    When I sign in as "ana" with the password "wrong"
    Then I see the Inertia component "Auth/Login"
    And the form shows an error on "__all__"

  Scenario: Returning to the page I was trying to reach
    When I sign in as "ana" with the right password and next "/notes/?page=2"
    Then I am redirected to "/notes/?page=2"

  Scenario: Ignoring a redirect to another website
    When I sign in as "ana" with the right password and next "https://evil.example/phish"
    Then I am redirected to "/notes/"

  Scenario: Signed-in users skip the login page
    Given I am logged in as "ana"
    When I open the login page
    Then I am redirected to "/notes/"

  Scenario: Signing out ends the session
    Given I am logged in as "ana"
    When I sign out
    Then I am redirected to "/"
    And I am no longer signed in
