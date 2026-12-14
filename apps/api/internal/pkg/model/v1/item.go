package v1

import (
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
	"google.golang.org/protobuf/types/known/timestamppb"

	pb "cornucopia/listah/internal/pkg/proto/v1"
)

var ItemConflictFields = []string{
	"id", "user_id",
}

type Item struct {
	bun.BaseModel `bun:"table:apps.items,alias:it"`
	Id            string `bun:",pk"`
	UserId        string
	Name          string
	Note          string
	Tags          []Tag             `bun:"type:jsonb"`
	Props         map[string]string `bun:"type:jsonb"`
	SoftDelete    bool              `bun:",nullzero,default:false"`
	// TagObjs       []Tag             `bun:"type:jsonb,scanonly"`
	// PropObjs      []MapObj          `bun:"type:jsonb,scanonly"`
	UpdatedBy    string
	UpdatedAt    time.Time
	ReactivateAt *time.Time
}

func (v *Item) ItemModelToItemProto() *pb.Item {
	to := []*pb.Tag{}
	for _, iv := range v.Tags {
		to = append(to, &pb.Tag{
			Id:     iv.Id,
			UserId: iv.UserId,
			Name:   iv.Name,
			Props:  iv.Props,
		})
	}
	// mo := []*pb.MapObj{}
	// for _, iv := range v.PropObjs {
	// 	mo = append(mo, &pb.MapObj{
	// 		Key:   iv.Key,
	// 		Value: iv.Value,
	// 	})
	// }
	return &pb.Item{
		Id:     v.Id,
		UserId: v.UserId,
		Name:   v.Name,
		Note:   v.Note,
		// Tags:       v.Tags,
		Tags:       to,
		Props:      v.Props,
		SoftDelete: v.SoftDelete,
		TagObjs:    to,
		// PropObjs:   mo,
		UpdatedAt: timestamppb.New(v.UpdatedAt),
		UpdatedBy: v.UpdatedBy,
	}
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
	// mo := []*pb.MapObj{}
	// for _, iv := range v.PropObjs {
	// 	mo = append(mo, &pb.MapObj{
	// 		Key:   iv.Key,
	// 		Value: iv.Value,
	// 	})
	// }
	return &pb.Item{
		Id:     v.Id,
		UserId: v.UserId,
		Name:   v.Name,
		Note:   v.Note,
		// Tags:       v.Tags,
		Tags:       to,
		Props:      v.Props,
		SoftDelete: v.SoftDelete,
		TagObjs:    to,
		// PropObjs:   mo,
		UpdatedAt: timestamppb.New(v.UpdatedAt),
		UpdatedBy: v.UpdatedBy,
	}
}

func ItemModelListToItemProtoList(m []*Item) ([]*pb.Item, error) {
	if len(m) > 0 {
		fmt.Printf("\n\n Filters: %+v \n\n\n\n\n", m[0])
	}

	items := []*pb.Item{}
	for _, v := range m {
		items = append(items, v.ToItemProto())
		// to := []*pb.Tag{}
		// for _, iv := range v.TagObjs {
		// 	to = append(to, &pb.Tag{
		// 		Id:     iv.Id,
		// 		UserId: iv.UserId,
		// 		Name:   iv.Name,
		// 		Props:  iv.Props,
		// 	})
		// }
		// mo := []*pb.MapObj{}
		// for _, iv := range v.PropObjs {
		// 	mo = append(mo, &pb.MapObj{
		// 		Key:   iv.Key,
		// 		Value: iv.Value,
		// 	})
		// }
		// items = append(items, &pb.Item{
		// 	Id:         v.Id,
		// 	UserId:     v.UserId,
		// 	Name:       v.Name,
		// 	Note:       v.Note,
		// 	Tags:       v.Tags,
		// 	Props:      v.Props,
		// 	SoftDelete: v.SoftDelete,
		// 	TagObjs:    to,
		// 	PropObjs:   mo,
		// 	UpdatedAt:  timestamppb.New(v.UpdatedAt),
		// 	UpdatedBy:  v.UpdatedBy,
		// })
	}
	if len(items) > 0 {
		fmt.Printf("\n\n Filters: %+v \n\n\n\n\n", items[0])
	}
	return items, nil
}

func ItemProtoToItemModel(msg []*pb.Item, genId bool) ([]*Item, []string, error) {
	items := []*Item{}
	check := map[string]bool{"name": true, "updated_by": true, "updated_at": true}

	for _, v := range msg {
		newItem := &Item{}
		if v.GetUserId() == "" {
			return nil, nil, MissingUserId
		}
		if v.GetName() == "" {
			return nil, nil, MissingName
		}

		// Get Tags
		if len(v.GetTags()) == 0 {
			return nil, nil, MissingTags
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
			return nil, nil, MissingTags
		}
		check["tags"] = true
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
		if v.GetNote() != "" {
			newItem.Note = v.GetNote()
			check["note"] = true
		}
		if len(v.GetProps()) != 0 {
			newItem.Props = v.GetProps()
			check["props"] = true
		}
		if v.GetSoftDelete() {
			newItem.SoftDelete = v.GetSoftDelete()
			check["soft_delete"] = true
		}
		check["reactivate_at"] = true
		if v.GetSuspension() != 0 {
			sus := time.Now().Add(time.Duration(v.GetSuspension()) * 24 * time.Hour)
			newItem.ReactivateAt = &sus
		} else {
			newItem.ReactivateAt = nil
		}
		items = append(items, newItem)
	}

	// Get the fields that need to be updated for conflict resolution
	res := []string{}
	for k := range check {
		res = append(res, k)
	}
	return items, res, nil
}
