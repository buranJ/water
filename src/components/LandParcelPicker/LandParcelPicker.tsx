import { FC, useEffect, useRef, useState } from 'react';
import { Alert, Modal, Radio, Select, Space, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import { ILandParcel, ILandParcelMatch, ILandParcelShort } from 'types/requests';

import { useLazyGetAllLandParcelsQuery } from 'api/LandParcel.api';

const { Text, Paragraph, Link } = Typography;

const STATUS_COLORS: Record<string, string> = {
  Согласовано: 'green',
  'Не согласовано': 'red',
  'Согласованно под гарантийное письмо': 'orange'
};

export const LandParcelStatus: FC<{ status?: string | null }> = ({ status }) =>
  status ? <Tag color={STATUS_COLORS[status]}>{status}</Tag> : <Tag>Статус не указан</Tag>;

const formatDate = (date?: string | null) => (date ? dayjs(date).format('DD.MM.YYYY') : undefined);

/** «№ 04-3491 от 09.12.2026» из номера и даты, каждая часть может отсутствовать */
const numberWithDate = (number?: string | null, date?: string | null) =>
  [number?.trim(), formatDate(date) && `от ${formatDate(date)}`].filter(Boolean).join(' ');

const parcelLabel = (parcel: ILandParcelShort) =>
  [parcel.address?.trim() || `Участок #${parcel.id}`, parcel.outgoing_number && `исх. ${parcel.outgoing_number}`, parcel.status]
    .filter(Boolean)
    .join(' · ');

interface LandParcelSelectProps {
  value?: number | null;
  onChange?: (value: number | null) => void;
  id?: string;
  /** Участки, найденные по адресу ТУ */
  matches: ILandParcelMatch[];
  /** Уже связанный участок — чтобы показать адрес, а не ID */
  linked?: ILandParcelShort | null;
}

/** Поле выбора земельного участка: сначала совпадения по адресу, по вводу — поиск по всем участкам */
export const LandParcelSelect: FC<LandParcelSelectProps> = ({ value, onChange, id, matches, linked }) => {
  const [search, setSearch] = useState('');
  const [known, setKnown] = useState<ILandParcelShort[]>([]);
  const [triggerSearch, { data, isFetching }] = useLazyGetAllLandParcelsQuery();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const handleSearch = (text: string) => {
    setSearch(text);
    if (timer.current) clearTimeout(timer.current);
    if (text.trim()) timer.current = setTimeout(() => triggerSearch({ search: text.trim(), page: 1, page_size: 20 }), 300);
  };

  const visible: ILandParcelShort[] = search.trim() ? (data?.results ?? []) : matches;
  const selected = [...matches, ...known, ...(linked ? [linked] : [])].find((parcel) => parcel.id === value);
  const options = selected && !search.trim() && !visible.some((p) => p.id === selected.id) ? [selected, ...visible] : visible;

  return (
    <Select
      id={id}
      size='large'
      allowClear
      showSearch
      filterOption={false}
      loading={isFetching}
      value={value ?? undefined}
      searchValue={search}
      onSearch={handleSearch}
      onChange={(next?: number) => {
        const parcel = options.find((p) => p.id === next);
        if (parcel) setKnown((prev) => [parcel, ...prev]);
        setSearch('');
        onChange?.(next ?? null);
      }}
      placeholder='Адрес, номер запроса или заказчик'
      notFoundContent={isFetching ? 'Поиск...' : search.trim() ? 'Ничего не найдено' : 'По адресу ничего не найдено, начните вводить'}
      options={options.map((parcel) => ({ value: parcel.id, label: parcelLabel(parcel), title: parcelLabel(parcel) }))}
    />
  );
};

const ParcelCard: FC<{ parcel: ILandParcel }> = ({ parcel }) => {
  const rows: [string, string | undefined][] = [
    ['Наименование', parcel.purpose],
    ['Заказчик', parcel.customer_name],
    ['Запрос', numberWithDate(parcel.request_number, parcel.council_date)],
    ['Входящий БВК', numberWithDate(parcel.incoming_request_number, parcel.incoming_request_date)],
    ['Исходящий', numberWithDate(parcel.outgoing_number, parcel.outgoing_date)]
  ];

  return (
    <div>
      <Space wrap size={8}>
        <Text strong>{parcel.address}</Text>
        <LandParcelStatus status={parcel.status} />
        <Link href={`/dashboard/land-parcels/${parcel.id}`} target='_blank' rel='noopener noreferrer'>
          Открыть
        </Link>
      </Space>
      {rows
        .filter(([, text]) => text)
        .map(([label, text]) => (
          <div key={label}>
            <Text type='secondary'>{label}: </Text>
            {text}
          </div>
        ))}
      {parcel.comment && (
        <Paragraph style={{ margin: '4px 0 0' }} ellipsis={{ rows: 3, expandable: true, symbol: 'ещё' }}>
          <Text type='secondary'>Комментарий: </Text>
          {parcel.comment}
        </Paragraph>
      )}
    </div>
  );
};

const KEEP_FORM_CHOICE = -1;

interface MatchListProps {
  matches: ILandParcelMatch[];
  initialValue: number | null;
  onChange: (value: number | null) => void;
}

const MatchList: FC<MatchListProps> = ({ matches, initialValue, onChange }) => {
  const [value, setValue] = useState<number>(initialValue ?? 0);
  const groups = [
    { title: 'Этот адрес', items: matches.filter((m) => m.match === 'exact') },
    { title: 'Похожий номер дома', items: matches.filter((m) => m.match === 'near') }
  ].filter((group) => group.items.length > 0);

  return (
    <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
      {matches.some((m) => m.status === 'Не согласовано') && (
        <Alert type='error' showIcon message='Среди найденных есть несогласованный участок' style={{ marginBottom: 12 }} />
      )}
      <Paragraph>Выберите участок, с которым связать ТУ.</Paragraph>
      <Radio.Group
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          onChange(e.target.value || null);
        }}
        style={{ width: '100%' }}
      >
        {groups.map((group) => (
          <div key={group.title} style={{ marginBottom: 12 }}>
            <Text type='secondary'>{group.title}</Text>
            {group.items.map((parcel) => (
              <Radio key={parcel.id} value={parcel.id} style={{ display: 'flex', alignItems: 'flex-start', marginTop: 8 }}>
                <ParcelCard parcel={parcel} />
              </Radio>
            ))}
          </div>
        ))}
        <Space direction='vertical'>
          {initialValue === KEEP_FORM_CHOICE && <Radio value={KEEP_FORM_CHOICE}>Оставить участок, выбранный в форме</Radio>}
          <Radio value={0}>Не связывать с участком</Radio>
        </Space>
      </Radio.Group>
    </div>
  );
};

/**
 * Окно «По этому адресу есть запрос на земельный участок».
 * Возвращает ID выбранного участка, null — не связывать, undefined — вернуться к форме.
 */
export const confirmLandParcel = (matches: ILandParcelMatch[], selectedId?: number | null): Promise<number | null | undefined> =>
  new Promise((resolve) => {
    let chosen = selectedId ?? matches.find((m) => m.match === 'exact')?.id ?? null;
    // Участок, выбранный вручную, может не входить в найденные по адресу — тогда оставляем его
    const isListed = chosen === null || matches.some((m) => m.id === chosen);
    Modal.confirm({
      title: 'По этому адресу есть запрос на земельный участок',
      width: 720,
      content: (
        <MatchList
          matches={matches}
          initialValue={isListed ? chosen : KEEP_FORM_CHOICE}
          onChange={(value) => (chosen = value === KEEP_FORM_CHOICE ? (selectedId ?? null) : value)}
        />
      ),
      okText: 'Продолжить',
      cancelText: 'Вернуться к форме',
      onOk: () => resolve(chosen),
      onCancel: () => resolve(undefined)
    });
  });
