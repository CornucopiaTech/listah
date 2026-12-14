import { faker } from '@faker-js/faker';
import path from 'path';
import { Client } from 'pg';
import { loadEnvFile } from 'node:process';

// import * as fs from 'fs';



const file_name = import.meta.filename;
const file_dir = import.meta.dirname;
const app_src_dir = path.dirname(file_dir);
const app_dir = path.dirname(app_src_dir);
const apps_dir = path.dirname(app_dir);
const prj_root_dir = path.dirname(apps_dir);
const local_infra_dir = path.join(prj_root_dir, "local-infra");
const env_path = path.join(local_infra_dir, ".env");

loadEnvFile(env_path); // Pass your custom relative or absolute path


// console.log({ file_name });
// console.log({ file_dir });
// console.log({ app_src_dir });
// console.log({ app_dir });
// console.log({ apps_dir });
// console.log({ prj_root_dir });
// console.log({ local_infra_dir });
// console.log({ env_path });
// console.log(process.env);


const maxUsers = 10;
const possibleUserIds = faker.helpers.multiple(
  () => faker.string.uuid(), { count: 2 * maxUsers }
);
const updaters = [
  "AUDIT_UPDATER_ENUM_UNSPECIFIED",
  "AUDIT_UPDATER_ENUM_FRONTEND",
  "AUDIT_UPDATER_ENUM_SYSOPS"
];
const allUserIds = [
  "user_2w6Aa0oNT0bhplyZZarP03PD4MJ",
  ...faker.helpers.uniqueArray(possibleUserIds, maxUsers)
];




async function run(client) {
  const res = await client.query('SELECT NOW()');
  console.log(res.rows[0]);
}

async function selectTags(client) {
  try {
    const res = await client.query(
      `
        SELECT t.*, JSON_AGG(DISTINCT tp.prop) props
        FROM apps.tags t
          LEFT JOIN apps.tag_props tp
            ON t.user_id = tp.user_id
            AND t.id = tp.tag_id
        GROUP BY t.user_id, t.id
      `
    );
    const allTags = await [...res.rows];
    // console.info({ tags: allTags.slice(0, 2), props: allTags[0].props });
    return allTags;
  } catch (err) {
    console.error("selecting tags - ", err);
  }

}

async function bulkUpsertTags(client, data) {
  if (!data.length) return [];

  // 1. Split the array of objects into separate arrays per column
  const ids = data.map(u => u.id);
  const userIds = data.map(u => u.userId);
  const names = data.map(u => u.name);
  const propses = data.map(u => JSON.stringify(u.props));
  const updatedBys = data.map(u => u.updated_by);
  const updatedAts = data.map(u => u.updated_at);

  // 2. Use UNNEST to turn the arrays back into rows inside Postgres
  const query = `
    WITH raw_data AS (
      SELECT * FROM UNNEST (
        $1::TEXT[], $2::TEXT[], $3::TEXT[],
        $4::JSONB[], $5::TEXT[], $6::TIMESTAMP[]
      ) AS t("id", user_id, name, props, updated_by, updated_at)
    )
    ,unnest_data AS (
      SELECT
        "id", user_id, "name", JSONB_ARRAY_ELEMENTS_TEXT(props::JSONB) prop,
        updated_by, updated_at
      FROM raw_data
    )
    ,tag_upsert AS (
      INSERT INTO apps.tags ("id", user_id, name, updated_by, updated_at)
      SELECT DISTINCT "id", user_id, name, updated_by, updated_at
      FROM raw_data
      ON CONFLICT (user_id, name)
      DO UPDATE SET
        "id" = EXCLUDED."id",
        updated_by = EXCLUDED.updated_by,
        updated_at = EXCLUDED.updated_at
    )
    ,tag_upsert_inactive AS (
      DELETE FROM apps.tag_props tgt
      USING (
        SELECT DISTINCT tp.user_id, tp.tag_id, tp.prop
        FROM apps.tag_props tp
          LEFT JOIN unnest_data t
            ON tp.user_id = t.user_id
            AND tp.tag_id = t.id
            AND tp.prop = t.prop
        WHERE t.prop IS NULL
      ) src
      WHERE
        tgt.user_id = src.user_id
        AND tgt.tag_id = src.tag_id
        AND tgt.prop = src.prop
    )
   ,tag_upsert_active AS (
      INSERT INTO apps.tag_props(user_id, tag_id, prop)
      SELECT DISTINCT user_id, id tag_id, prop
      FROM unnest_data t
      ON CONFLICT (user_id, tag_id, prop)
      DO NOTHING
    )
    SELECT * FROM unnest_data
  `;

  const values = [ids, userIds, names, propses, updatedBys, updatedAts];
  const { rows } = await client.query(query, values);
  return rows;
}

async function bulkUpsertItems(client, data) {
  if (!data.length) return [];

  // 1. Split the array of objects into separate arrays per column
  const ids = data.map(u => u.id);
  const userIds = data.map(u => u.userId);
  const names = data.map(u => u.name);
  const notes = data.map(u => u.note);
  const tagses = data.map(u => JSON.stringify(u.tags));
  const propses = data.map(u => JSON.stringify(u.props));
  const updatedBys = data.map(u => u.updated_by);
  const updatedAts = data.map(u => u.updated_at);

  // 2. Use UNNEST to turn the arrays back into rows inside Postgres
  const query = `
    WITH raw_data AS (
      SELECT * FROM UNNEST (
        $1::TEXT[], $2::TEXT[], $3::TEXT[],
        $4::TEXT[], $5::JSONB[], $6::JSONB[],
        $7::TEXT[], $8::TIMESTAMP[]
      ) AS t("id", user_id, "name", note, tags, props, updated_by, updated_at)
    )
    ,pre_unnest_data AS (
      SELECT
        "id", user_id, "name", note, propsb, tagsb, updated_by, updated_at
      FROM raw_data
        LEFT JOIN LATERAL JSONB_ARRAY_ELEMENTS_TEXT(tags::JSONB) AS tagsb ON TRUE
        LEFT JOIN LATERAL JSONB_ARRAY_ELEMENTS_TEXT(props::JSONB) AS propsb ON TRUE
    )
    ,unnest_data AS (
      SELECT
        "id", user_id, "name", note,
        tagsb, propsb,
        propsb::JSONB->>'prop_key' prop_key,
        propsb::JSONB->>'prop_value' prop_value,
        tagsb::JSONB->>'id' tag_id,
        updated_by, updated_at
      FROM pre_unnest_data
      --WHERE tagsb IS NOT NULL
    )
    ,core_upsert AS (
      INSERT INTO apps.items ("id", user_id, "name", updated_by, updated_at)
      SELECT "id", user_id, name, updated_by, updated_at
      FROM raw_data
      ON CONFLICT ("id", user_id)
      DO UPDATE SET
        "name" = EXCLUDED."name",
        updated_by = EXCLUDED.updated_by,
        updated_at = EXCLUDED.updated_at
    )
    ,tags_upsert_inactive AS (
      DELETE FROM apps.item_tags tgt
      USING (
        SELECT DISTINCT it.item_id, it.user_id, it.tag_id
        FROM apps.item_tags it
          LEFT JOIN unnest_data i
            ON i.id = it.item_id
            AND i.user_id = it.user_id
            AND i.tag_id = it.tag_id
        WHERE i.tag_id IS NULL
      ) src
      WHERE tgt.item_id = src.item_id
        AND tgt.user_id = src.user_id
        AND tgt.tag_id = src.tag_id
    )
   ,tags_upsert_active AS (
      INSERT INTO apps.item_tags (item_id, user_id, tag_id)
      SELECT DISTINCT i.id item_id, i.user_id, i.tag_id
      FROM unnest_data i
      ON CONFLICT (item_id, user_id, tag_id)
      DO NOTHING
    )
    ,props_upsert_inactive AS (
      DELETE FROM apps.item_props tgt
      USING (
        SELECT DISTINCT it.item_id, it.user_id, it.prop_key
        FROM apps.item_props it
          LEFT JOIN unnest_data i
            ON i.id = it.item_id
            AND i.user_id = it.user_id
            AND i.prop_key = it.prop_key
        WHERE i.prop_key IS NULL
      ) src
      WHERE tgt.item_id = src.item_id
        AND tgt.user_id = src.user_id
        AND tgt.prop_key = src.prop_key
    )
   ,props_upsert_active AS (
      INSERT INTO apps.item_props (item_id, user_id, prop_key, prop_value)
      SELECT DISTINCT i.id item_id, i.user_id, i.prop_key, i.prop_value
      FROM unnest_data i
      ON CONFLICT (item_id, user_id, prop_key)
      DO UPDATE SET
        prop_value = EXCLUDED.prop_value
      WHERE apps.item_props.prop_value IS DISTINCT FROM EXCLUDED.prop_value
    )
    SELECT * FROM unnest_data
  `;

  const values = [
    ids, userIds, names, notes, tagses,
    propses, updatedBys, updatedAts
  ];

  try {
    const { rows } = await client.query(query, values);
    return rows;
  } catch (err) {
    console.error("upserting item - ", err);
  }

}

async function bulkUpsertFilters(client, data) {
  if (!data.length) return [];

  // 1. Split the array of objects into separate arrays per column
  const ids = data.map(u => u.id);
  const userIds = data.map(u => u.userId);
  const names = data.map(u => u.name);
  const tagses = data.map(u => JSON.stringify(u.tags));
  const updatedBys = data.map(u => u.updated_by);
  const updatedAts = data.map(u => u.updated_at);


  // 2. Use UNNEST to turn the arrays back into rows inside Postgres
  const query = `
    WITH raw_data AS (
      SELECT * FROM UNNEST (
        $1::TEXT[], $2::TEXT[], $3::TEXT[],
        $4::JSONB[], $5::TEXT[], $6::TIMESTAMP[]
      ) AS t("id", user_id, "name", tags, updated_by, updated_at)
    )
    ,pre_unnest_data AS (
      SELECT
        "id", user_id, "name", tagsb, updated_by, updated_at
      FROM raw_data
        LEFT JOIN LATERAL JSONB_ARRAY_ELEMENTS_TEXT(tags::JSONB) AS tagsb ON TRUE
    )
    ,unnest_data AS (
      SELECT
        "id", user_id, "name", tagsb,
        tagsb::JSONB->>'id' tag_id,
        updated_by, updated_at
      FROM pre_unnest_data
    )
    ,core_upsert AS (
      INSERT INTO apps.filters ("id", user_id, "name", updated_by, updated_at)
      SELECT "id", user_id, name, updated_by, updated_at
      FROM raw_data
      ON CONFLICT (user_id, "name")
      DO UPDATE SET
        "id" = EXCLUDED."id",
        updated_by = EXCLUDED.updated_by,
        updated_at = EXCLUDED.updated_at
    )
    ,tags_upsert_inactive AS (
      DELETE FROM apps.filter_tags tgt
      USING (
        SELECT DISTINCT it.filter_id, it.user_id, it.tag_id
        FROM apps.filter_tags it
          LEFT JOIN unnest_data i
            ON i.id = it.filter_id
            AND i.user_id = it.user_id
            AND i.tag_id = it.tag_id
        WHERE i.tag_id IS NULL
      ) src
      WHERE tgt.filter_id = src.filter_id
        AND tgt.user_id = src.user_id
        AND tgt.tag_id = src.tag_id
    )
   ,tags_upsert_active AS (
      INSERT INTO apps.filter_tags (filter_id, user_id, tag_id)
      SELECT DISTINCT i.id filter_id, i.user_id, i.tag_id
      FROM unnest_data i
      ON CONFLICT (filter_id, user_id, tag_id)
      DO NOTHING
    )
    SELECT * FROM unnest_data
  `;

  const values = [ids, userIds, names, tagses, updatedBys, updatedAts];
  const { rows } = await client.query(query, values);
  return rows;
}

function fakeTags(arraySize) {
  let maxProps = 10 * arraySize;
  const maxTagProps = 10;
  const possiblePropIndex = [...Array(maxTagProps).keys()].filter(i => i > 0);

  let allProps = faker.helpers.multiple(() => faker.word.noun(), { count: 2 * maxProps });
  let updaters = ["AUDIT_UPDATER_ENUM_UNSPECIFIED", "AUDIT_UPDATER_ENUM_FRONTEND", "AUDIT_UPDATER_ENUM_SYSOPS"];

  // allProps = faker.helpers.uniqueArray(allProps, maxProps);
  allProps = [...new Set(allProps)];

  let combFaked = faker.helpers.multiple(
    () => ({
      id: faker.string.uuid(),
      userId: faker.helpers.arrayElement(allUserIds),
      name: faker.word.sample(),
      props: faker.helpers.uniqueArray(faker.helpers.multiple(
        () => (faker.helpers.arrayElement(allProps)),
        {
          count: { min: 1, max: faker.helpers.arrayElement(possiblePropIndex) }
        }
      ), maxTagProps),

      "updated_by": faker.helpers.arrayElement(updaters),
      "updated_at": faker.helpers.arrayElement([faker.date.past(), null]),
    }),
    { count: 2 * arraySize }
  );
  // Prevent duplicate tag name
  const uniqueTagNames = [...new Set(combFaked.map(i => i.name))];
  const uniqueCombFaked = uniqueTagNames.reduce((acc, it) => {
    return [...acc, combFaked.filter((i) => i.name == it)[0]]
  }, []);
  return uniqueCombFaked;
  // return JSON.stringify({ tags: uniqueCombFaked });
}

async function loadTags(c, maxLoaded, maxGen) {
  for (let i = 0; i < maxLoaded; i++) {
    try {
      const data = fakeTags(maxGen);
      // console.info("Tags data: ", data.slice(0, 2));
      const results = await bulkUpsertTags(c, data);
      // console.info("Data Upsert result", results.slice(0, 2));
      // console.info("Data Upsert result", results);
    } catch (e) {
      console.info(e)
    }
  }
}

async function fakeFilters(arraySize, tagList, user) {
  // console.log('fakeFilters - ', tagList.slice(0, 2))
  const maxFilterTag = 5;
  // const allTags = await tagList.map(i => i.id);
  const allTags = await tagList.map(i => ({ id: i.id, user_id: i.user_id, name: i.name }));

  const possibleTagIndex = [...Array(allTags.length).keys()].filter(i => i > 0);

  let combFaked = await faker.helpers.multiple(
    () => ({
      id: faker.string.uuid(),
      userId: user,
      name: faker.lorem.sentence(),
      tags: faker.helpers.uniqueArray(faker.helpers.multiple(
        () => (faker.helpers.arrayElement(allTags)),
        {
          count: { min: 1, max: faker.helpers.arrayElement(possibleTagIndex) }
        }
      ), maxFilterTag),

      "updated_by": faker.helpers.arrayElement(updaters),
      "updated_at": faker.helpers.arrayElement([faker.date.past(), null]),
    }),
    { count: arraySize }
  );
  return combFaked;
  // return await JSON.stringify({ filters: combFaked });
}

async function loadFilters(c, maxLoaded, maxGen, tags, user) {
  for (let i = 0; i < maxLoaded; i++) {
    try {
      const data = await fakeFilters(maxGen, tags, user);
      // console.info(data.slice(0, 2));
      const results = await bulkUpsertFilters(c, data);
      // console.info(results.slice(0, 2));
    } catch (e) {
      console.info(`Load Filters - `, e.message);
    }
  }
}

async function fakeItems(arraySize, tagList, user) {
  const maxItemTags = 7;
  const possibleTagIndex = [...Array(maxItemTags).keys()].filter(i => i > 0);
  // const allTags = await tagList.map(i => i.id);
  const allTags = await tagList.map(i => ({ id: i.id, user_id: i.user_id, name: i.name }));

  let combFaked = faker.helpers.multiple(
    () => ({
      id: faker.string.uuid(),
      userId: user,
      name: faker.lorem.sentence(),
      note: faker.lorem.sentence(),
      tags: faker.helpers.uniqueArray(faker.helpers.multiple(
        () => (faker.helpers.arrayElement(allTags)),
        {
          count: { min: 1, max: faker.helpers.arrayElement(possibleTagIndex) }
        }
      ), maxItemTags),
      "updated_by": faker.helpers.arrayElement(updaters),
      "updated_at": faker.helpers.arrayElement([faker.date.past(), null]),
    }),
    { count: arraySize }
  );
  combFaked = combFaked.map((i) => {
    let p = i.tags.reduce((acc, t) => {
      return [...acc, ...tagList.filter(tl => tl.id == t.id)[0].props];
    }, [])
    p = new Set(p)
    p = [...p]
    const prps = p.map(ip => ({
      prop_key: ip,
      prop_value: faker.word.sample()
    }))
    return { ...i, props: prps }
  })
  return combFaked;
}

async function loadItems(c, maxLoaded, maxGen, tags, user) {
  for (let i = 0; i < maxLoaded; i++) {
    try {
      const data = await fakeItems(maxGen, tags, user);
      // console.info(data.slice(0, 2));
      const results = await bulkUpsertItems(c, data);
      // console.info(results.slice(0, 2));
    } catch (e) {
      console.info(`Load Items - `, e.message);
    }
  }
}

async function createClient() {
  const client = new Client({
    connectionString: `postgresql://${process.env.POSTGRES_USER}:${process.env.POSTGRES_PASSWORD}@${process.env.DATABASE_HOST}:${process.env.DATABASE_PORT}/${process.env.POSTGRES_DB}`,
  });
  await client.connect();


  await run(client);
  return client
}

function loader() {
  createClient().then(
    (c) => {
      loadTags(c, 1, 2000)
      return c;
    }
  ).then(
    (c) => {
      return c, selectTags(c)
    }
  ).then(
    (c, allTags) => {
      const alltags = allTags.map(
        (t) => ({ ...t, userId: t.user_id })
      );
      const allUserIds = [...(new Set(alltags.map((t) => t.userId)))]
    }
  ).then(
    (c) => c.end()
  );



  // let allTags = await selectTags();
  // allTags = allTags.map(
  //   (t) => ({ ...t, userId: t.user_id })
  // );

  // const allUserIds = [...(new Set(allTags.map((t) => t.userId)))]
  // await allUserIds.forEach(async (uId) => {
  //   try {
  //     const tags = allTags.filter((t) => t.userId == uId);
  //     // console.info({ uId, tags });
  //     await loadItems(client, 10, 1000, tags, uId);
  //     await loadFilters(client, 10, 1000, tags, uId);
  //   } catch (error) {
  //     console.info('Load Filters and Items - ', error.message)
  //   }
  // }).then(() => await client.end());

  // await bulkUpsertSummaries();
  // await run();
}


async function load_db_prev() {
  const client = await createClient();
  // await loadTags(client, 1, 2000);
  const allTags = await selectTags(client);
  const alltags = allTags.map(
    (t) => ({ ...t, userId: t.user_id })
  );

  const allUserIds = [...(new Set(alltags.map((t) => t.userId)))];
  // console.info({ tags: allTags.slice(0, 2) });
  // console.info({ tags: alltags.slice(0, 2) });
  // console.info({ allUserIds });

  allUserIds.forEach(
    async (uId) => {
      try {
        const tags = alltags.filter((t) => t.userId == uId);
        // console.info({ uId, tags: tags.slice(0, 2) });
        await loadItems(client, 1, 1000, tags, uId);
        // await loadFilters(client, 1, 1000, tags, uId);
      } catch (error) {
        console.info('Load Filters and Items - ', error.message)
      }
    }
  );
  // await client.end();

  // await bulkUpsertSummaries();
  // await run();

}


async function load_db() {
  const client = await createClient();

  try {
    // await loadTags(client, 1, 2000);

    const allTags = await selectTags(client);
    const alltags = allTags.map(
      (t) => ({ ...t, userId: t.user_id })
    );

    const allUserIds = [...(new Set(alltags.map((t) => t.userId)))];

    for (const uId of allUserIds) {
      const tags = alltags.filter((t) => t.userId == uId);
      await loadItems(client, 10, 1000, tags, uId);
      await loadFilters(client, 10, 1000, tags, uId);
    }
  } catch (err) {
    console.info('Load DB - ', err.message)
  } finally {
    client.end();
  }
}

await load_db();
