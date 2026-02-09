package tests

import (
	"sync"
	"testing"

	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	"tesla-energy-service/server/db"
	"tesla-energy-service/server/models"
	"tesla-energy-service/server/repositories"
)

var setupDBOnce sync.Once

func setupTestDB(t *testing.T) {
	t.Helper()
	setupDBOnce.Do(func() {
		gormDB, err := gorm.Open(sqlite.Open("file::memory:?cache=shared"), &gorm.Config{
			Logger: logger.Default.LogMode(logger.Silent),
		})
		if err != nil {
			panic("in-memory DB: " + err.Error())
		}
		if err := gormDB.AutoMigrate(&models.User{}, &models.Plan{}); err != nil {
			panic("migrate: " + err.Error())
		}
		db.DBInstance = gormDB
	})
}

func TestUserRepository_CreateAndFind(t *testing.T) {
	setupTestDB(t)
	u := &models.User{Email: "repo-test@example.com", Password: "hashed"}
	if err := repositories.CreateUser(u); err != nil {
		t.Fatalf("CreateUser: %v", err)
	}
	if u.ID == 0 {
		t.Fatal("CreateUser should set ID")
	}

	got, err := repositories.FindUserByID(u.ID)
	if err != nil {
		t.Fatalf("FindUserByID: %v", err)
	}
	if got.Email != u.Email {
		t.Errorf("FindUserByID: email %q, want %q", got.Email, u.Email)
	}
}

func TestUserRepository_FindByEmail(t *testing.T) {
	setupTestDB(t)
	u := &models.User{Email: "find-email@example.com", Password: "hash"}
	if err := repositories.CreateUser(u); err != nil {
		t.Fatalf("CreateUser: %v", err)
	}

	got, err := repositories.FindUserByEmail("find-email@example.com")
	if err != nil {
		t.Fatalf("FindUserByEmail: %v", err)
	}
	if got.ID != u.ID {
		t.Errorf("FindUserByEmail: id %d, want %d", got.ID, u.ID)
	}
}

func TestUserRepository_Update(t *testing.T) {
	setupTestDB(t)
	u := &models.User{Email: "update-user@example.com", Password: "old"}
	if err := repositories.CreateUser(u); err != nil {
		t.Fatalf("CreateUser: %v", err)
	}

	err := repositories.UpdateUser(u, map[string]interface{}{"email": "updated@example.com"})
	if err != nil {
		t.Fatalf("UpdateUser: %v", err)
	}

	got, _ := repositories.FindUserByID(u.ID)
	if got.Email != "updated@example.com" {
		t.Errorf("after update: email %q, want updated@example.com", got.Email)
	}
}

func TestPlanRepository_CreateAndFind(t *testing.T) {
	setupTestDB(t)
	p := &models.Plan{
		UserID:       1,
		Name:         "Repo Plan",
		MegapackXL:   1,
		Megapack2:    0,
		Megapack:     0,
		PowerPack:    0,
		Transformers: 1,
		Cost:         130000,
	}
	if err := repositories.CreatePlan(p); err != nil {
		t.Fatalf("CreatePlan: %v", err)
	}
	if p.ID == 0 {
		t.Fatal("CreatePlan should set ID")
	}

	got, err := repositories.FindPlanByID(p.ID)
	if err != nil {
		t.Fatalf("FindPlanByID: %v", err)
	}
	if got.Name != p.Name || got.UserID != p.UserID {
		t.Errorf("FindPlanByID: name=%q userID=%d, want name=%q userID=%d", got.Name, got.UserID, p.Name, p.UserID)
	}
}

func TestPlanRepository_FindByUserID(t *testing.T) {
	setupTestDB(t)
	userID := int64(42)
	p1 := &models.Plan{UserID: userID, Name: "First", Transformers: 0, Cost: 0}
	p2 := &models.Plan{UserID: userID, Name: "Second", Transformers: 0, Cost: 0}
	repositories.CreatePlan(p1)
	repositories.CreatePlan(p2)

	plans, err := repositories.FindPlansByUserID(userID)
	if err != nil {
		t.Fatalf("FindPlansByUserID: %v", err)
	}
	if len(plans) < 2 {
		t.Errorf("FindPlansByUserID: got %d plans, want at least 2", len(plans))
	}
}

func TestPlanRepository_UpdateAndDelete(t *testing.T) {
	setupTestDB(t)
	p := &models.Plan{UserID: 1, Name: "ToUpdate", Transformers: 0, Cost: 0}
	if err := repositories.CreatePlan(p); err != nil {
		t.Fatalf("CreatePlan: %v", err)
	}

	err := repositories.UpdatePlan(p, map[string]interface{}{"name": "Updated"})
	if err != nil {
		t.Fatalf("UpdatePlan: %v", err)
	}
	got, _ := repositories.FindPlanByID(p.ID)
	if got.Name != "Updated" {
		t.Errorf("after update: name %q, want Updated", got.Name)
	}

	if err := repositories.DeletePlan(p); err != nil {
		t.Fatalf("DeletePlan: %v", err)
	}
	_, err = repositories.FindPlanByID(p.ID)
	if err == nil {
		t.Fatal("FindPlanByID after delete should fail")
	}
}
