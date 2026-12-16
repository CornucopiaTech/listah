package v1

import (
	pb "cornucopia/listah/internal/pkg/proto/v1"
	"time"

	"github.com/google/uuid"
	"github.com/uptrace/bun"
	"google.golang.org/protobuf/types/known/timestamppb"
)

type Tag struct {
	bun.BaseModel `bun:"table:apps.tags,alias:t"`
	Id            string `bun:",pk"`
	UserId        string
	Name          string
	Props         []string
	Count         int32     `bun:",scanonly"`
	SoftDelete    bool      `json:"softDelete" bun:"soft_delete"`
	UpdatedBy     string    `json:"updatedBy" bun:"updated_by"`
	UpdatedAt     time.Time `json:"updatedAt" bun:"updated_at,nullzero,notnull,default:current_timestamp"`
}

type PropertyTags struct {
	Prop string
	Tags []Tag
}

func (v *Tag) ToTagProto() *pb.Tag {
	return &pb.Tag{
		Id:         v.Id,
		UserId:     v.UserId,
		Name:       v.Name,
		Props:      v.Props,
		Count:      int32(v.Count),
		SoftDelete: v.SoftDelete,
		UpdatedAt:  timestamppb.New(v.UpdatedAt),
		UpdatedBy:  v.UpdatedBy,
	}
}

func TagModelListToTagProtoList(m []*Tag) []*pb.Tag {
	c := []*pb.Tag{}
	for _, v := range m {
		c = append(c, v.ToTagProto())
	}
	return c
}

func TagProtoToTagModel(msg []*pb.Tag, genId bool) ([]*Tag, error) {
	items := []*Tag{}

	for _, v := range msg {
		newItem := &Tag{}
		if v.GetUserId() == "" {
			return nil, MissingUserId
		}
		if v.GetName() == "" {
			return nil, MissingName
		}
		gProps := []string{}
		for _, gP := range v.GetProps() {
			if gP != "" {
				gProps = append(gProps, gP)
			}
		}
		if len(gProps) == 0 {
			return nil, MissingProps
		}
		newItem.Props = gProps

		id := v.GetId()
		if id == "" && genId {
			id = uuid.Must(uuid.NewV7()).String()
		}
		newItem.Id = id
		newItem.UserId = v.GetUserId()
		newItem.Name = v.GetName()
		newItem.UpdatedBy = "api"
		newItem.UpdatedAt = time.Now()

		if v.GetSoftDelete() {
			newItem.SoftDelete = true
		}
		items = append(items, newItem)
	}

	return items, nil
}

func TagPropertyModelToTagPropertyMapProto(m []TagPropertyMapModel) map[string]*pb.StringList {
	r := map[string]*pb.StringList{}
	for _, v0 := range m {
		for k, v1 := range v0.Props {
			r[k] = &pb.StringList{Value: v1}
		}
	}
	return r
}

func MapModelToTagPropertyMapProto(m []TagPropertyMapModel) map[string]*pb.StringList {
	r := map[string]*pb.StringList{}

	for _, v0 := range m {
		for k, v1 := range v0.Props {
			r[k] = &pb.StringList{Value: v1}
		}
	}

	return r
}

// func PropertyTagsModelToPropertyTagsProto(m []PropertyTags) map[string]*pb.StringList {
// 	r := map[string]*pb.StringList{}

// 	for _, v0 := range m {
// 		for k, v1 := range v0.Props {
// 			r[k] = &pb.StringList{Value: v1}
// 		}
// 	}

// 	return r
// }
