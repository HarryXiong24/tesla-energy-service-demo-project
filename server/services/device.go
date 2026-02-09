package services

import "tesla-energy-service/server/models"

func GetAllDevices() []models.Device {
	return models.Devices
}
