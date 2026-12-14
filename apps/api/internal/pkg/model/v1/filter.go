package v1

import (
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
	"google.golang.org/protobuf/types/known/timestamppb"

	pb "cornucopia/listah/internal/pkg/proto/v1"
)

type Filter struct {
	bun.BaseModel `bun:"table:apps.filters,alias:sf"`
	Id            string `bun:",pk"`
	UserId        string
	Name          string
	// Tags          []string `bun:"type:jsonb"`
	Tags       []Tag `bun:"type:jsonb"`
	TagObjs    []Tag `bun:"type:jsonb,scanonly"`
	Count      int32 `bun:",scanonly"`
	SoftDelete bool
	UpdatedBy  string
	UpdatedAt  time.Time
}

func (v *Filter) ToFilterProto() *pb.Filter {
	to := []*pb.Tag{}
	for _, iv := range v.Tags {
		to = append(to, &pb.Tag{
			Id:     iv.Id,
			UserId: iv.UserId,
			Name:   iv.Name,
			Props:  iv.Props,
		})
	}
	return &pb.Filter{
		Id:         v.Id,
		UserId:     v.UserId,
		Name:       v.Name,
		Tags:       to,
		Count:      int32(v.Count),
		SoftDelete: v.SoftDelete,
		UpdatedAt:  timestamppb.New(v.UpdatedAt),
		UpdatedBy:  v.UpdatedBy,
	}
}

func FilterModelListToFilterProtoList(m []*Filter) []*pb.Filter {
	c := []*pb.Filter{}
	for _, v := range m {
		c = append(c, v.ToFilterProto())
	}
	return c
}

func FilterProtoToFilterModel(msg []*pb.Filter, genId bool) ([]*Filter, []string, error) {
	savedFilters := []*Filter{}
	check := map[string]bool{"name": true, "updated_by": true, "updated_at": true}
	for _, v := range msg {
		newItem := &Filter{}

		if v.GetUserId() == "" {
			return nil, nil, MissingUserId
		}
		if v.GetName() == "" {
			return nil, nil, MissingName
		}
		if len(v.GetTags()) == 0 {
			return nil, nil, MissingTags
		}

		// Get Tags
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

		// Get Ids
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
		if v.GetSoftDelete() {
			newItem.SoftDelete = v.GetSoftDelete()
			check["soft_delete"] = true
		}
		savedFilters = append(savedFilters, newItem)
	}

	res := []string{}
	for k := range check {
		res = append(res, k)
	}

	return savedFilters, res, nil
}
