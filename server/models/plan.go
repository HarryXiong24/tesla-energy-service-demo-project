package models

import (
	"time"

	"gorm.io/gorm"
)

type Plan struct {
	ID           int64          `gorm:"primarykey" json:"id"`
	UserID       int64          `gorm:"column:user_id;not null;index" json:"user_id"`
	Name         string         `gorm:"column:name;size:200;not null" json:"name"`
	MegapackXL   int            `gorm:"column:megapack_xl;not null;default:0" json:"megapack_xl"`
	Megapack2    int            `gorm:"column:megapack_2;not null;default:0" json:"megapack_2"`
	Megapack     int            `gorm:"column:megapack;not null;default:0" json:"megapack"`
	PowerPack    int            `gorm:"column:powerpack;not null;default:0" json:"powerpack"`
	Transformers int            `gorm:"column:transformers;not null;default:0" json:"transformers"`
	Cost         int            `gorm:"column:cost;not null;default:0" json:"cost"`
	Energy       float64        `gorm:"column:energy;not null;default:0" json:"energy"`
	Area         float64        `gorm:"column:area;not null;default:0" json:"area"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`
}

func (Plan) TableName() string {
	return "plans"
}
