package v1

import (
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
	"google.golang.org/protobuf/types/known/timestamppb"

	pb "cornucopia/listah/internal/pkg/proto/v1"
)

type ItemProp struct {
	Key   string
	Value string
}

type Item struct {
	bun.BaseModel `bun:"table:apps.items,alias:it"`
	Id            string `bun:",pk"`
	UserId        string
	Name          string
	Tags          []Tag      `bun:"type:jsonb,scanonly"`
	Props         []ItemProp `bun:"type:jsonb,scanonly"`
	SoftDelete    bool       `bun:",nullzero,default:false"`
	UpdatedBy     string
	UpdatedAt     time.Time
	ReactivateAt  *time.Time
}

func (v *Item) ToItemProto() *pb.Item {
	to := []*pb.Tag{}
	for _, iv := range v.Tags {
		to = append(to, &pb.Tag{
			Id:     iv.Id,
			UserId: iv.UserId,
			Name:   iv.Name,
			Props:  iv.Props,
		})
	}
	tp := []*pb.ItemProp{}
	for _, iv := range v.Props {
		tp = append(tp, &pb.ItemProp{
			Key:   iv.Key,
			Value: iv.Value,
		})
	}
	return &pb.Item{
		Id:         v.Id,
		UserId:     v.UserId,
		Name:       v.Name,
		Tags:       to,
		Props:      tp,
		SoftDelete: v.SoftDelete,
		UpdatedAt:  timestamppb.New(v.UpdatedAt),
		UpdatedBy:  v.UpdatedBy,
	}
}

func ItemModelListToItemProtoList(m []*Item) ([]*pb.Item, error) {
	if len(m) > 0 {
		fmt.Printf("\n\n Items: %+v \n\n\n\n\n", m[0])
	}

	items := []*pb.Item{}
	for _, v := range m {
		items = append(items, v.ToItemProto())
	}
	if len(items) > 0 {
		fmt.Printf("\n\n Items: %+v \n\n\n\n\n", items[0])
	}
	return items, nil
}

func ItemProtoToItemModel(msg []*pb.Item, genId bool) ([]*Item, error) {
	items := []*Item{}

	for _, v := range msg {
		newItem := &Item{}
		if v.GetUserId() == "" {
			return nil, MissingUserId
		}
		if v.GetName() == "" {
			return nil, MissingName
		}

		// Get Tags
		if len(v.GetTags()) == 0 {
			return nil, MissingTags
		}
		gTags := []Tag{}
		for _, gP := range v.GetTags() {
			if gP.GetId() != "" {
				to := Tag{
					Id:     gP.GetId(),
					UserId: gP.GetUserId(),
					Name:   gP.GetName(),
					Props:  gP.GetProps(),
				}
				gTags = append(gTags, to)
			}
		}
		if len(gTags) == 0 {
			return nil, MissingTags
		}
		newItem.Tags = gTags

		id := v.GetId()
		if id == "" && genId {
			id = uuid.Must(uuid.NewV7()).String()
		}
		newItem.Id = id
		newItem.UserId = v.GetUserId()
		newItem.Name = v.GetName()
		newItem.UpdatedBy = "api"
		newItem.UpdatedAt = time.Now()

		// Set values that have not been set to nil
		if len(v.GetTags()) == 0 {
			return nil, MissingTags
		}
		gProps := []ItemProp{}
		for _, gP := range v.GetProps() {
			if gP.GetKey() != "" {
				to := ItemProp{
					Key:   gP.GetKey(),
					Value: gP.GetValue(),
				}
				gProps = append(gProps, to)
			}
		}

		if len(gProps) != 0 {
			newItem.Props = gProps
		}
		if v.GetSoftDelete() {
			newItem.SoftDelete = v.GetSoftDelete()
		}
		if v.GetSuspension() != 0 {
			sus := time.Now().Add(time.Duration(v.GetSuspension()) * 24 * time.Hour)
			newItem.ReactivateAt = &sus
		} else {
			newItem.ReactivateAt = nil
		}
		items = append(items, newItem)
	}

	return items, nil
}
