package models

type Device struct {
	ID          int64   `json:"id"`
	DeviceID    string  `json:"device_id"`
	DeviceName  string  `json:"device_name"`
	Width       int     `json:"width"`
	Depth       int     `json:"depth"`
	Energy      float64 `json:"energy"`
	Cost        int     `json:"cost"`
	ReleaseYear int     `json:"release_year"`
}

var Devices = []Device{
	{
		ID:          1,
		DeviceID:    "megapack_xl",
		DeviceName:  "Megapack XL",
		Width:       40,
		Depth:       10,
		Energy:      4,
		Cost:        120000,
		ReleaseYear: 2022,
	},
	{
		ID:          2,
		DeviceID:    "megapack_2",
		DeviceName:  "Megapack 2",
		Width:       30,
		Depth:       10,
		Energy:      3,
		Cost:        80000,
		ReleaseYear: 2021,
	},
	{
		ID:          3,
		DeviceID:    "megapack",
		DeviceName:  "Megapack",
		Width:       30,
		Depth:       10,
		Energy:      2,
		Cost:        50000,
		ReleaseYear: 2005,
	},
	{
		ID:          4,
		DeviceID:    "powerpack",
		DeviceName:  "PowerPack",
		Width:       10,
		Depth:       10,
		Energy:      1,
		Cost:        10000,
		ReleaseYear: 2000,
	},
	{
		ID:          5,
		DeviceID:    "transformer",
		DeviceName:  "Transformer",
		Width:       10,
		Depth:       10,
		Energy:      -0.5,
		Cost:        10000,
		ReleaseYear: 0,
	},
}

// builds a map from device_id to cost for quick lookup
func BuildDeviceCostMap() map[string]int {
	costMap := make(map[string]int, len(Devices))
	for _, d := range Devices {
		costMap[d.DeviceID] = d.Cost
	}
	return costMap
}
