package tests

import (
	"tesla-energy-service/server/utils"
	"testing"
)

func TestHashPassword_and_CheckPassword(t *testing.T) {
	password := "mySecretP@ss123"
	hash, err := utils.HashPassword(password)
	if err != nil {
		t.Fatalf("HashPassword failed: %v", err)
	}
	if hash == "" {
		t.Fatal("HashPassword returned empty string")
	}
	if hash == password {
		t.Fatal("hash should not equal plain password")
	}

	if !utils.CheckPassword(password, hash) {
		t.Fatal("CheckPassword(password, hash) should be true")
	}
}

func TestCheckPassword_WrongPassword(t *testing.T) {
	hash, _ := utils.HashPassword("correct")
	if utils.CheckPassword("wrong", hash) {
		t.Fatal("CheckPassword with wrong password should be false")
	}
}
