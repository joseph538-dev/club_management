from datetime import datetime, time
from django.utils.dateparse import parse_date
from rest_framework.exceptions import ValidationError
from django.utils import timezone


def parse_time_slot(value):
    raw = (value or '').strip()
    if raw.lower() in {'full day', 'all day'}:
        return time(0, 0), time(23, 59, 59)
    parts = raw.split('-', 1)
    if len(parts) != 2:
        raise ValidationError({'time_slot': 'Use a start-end time such as 09:00 - 12:00.'})

    def parse(part):
        part = part.strip()
        for fmt in ('%H:%M', '%I:%M %p', '%I %p'):
            try:
                return datetime.strptime(part.upper(), fmt).time()
            except ValueError:
                pass
        raise ValidationError({'time_slot': 'Use 24-hour HH:MM or 12-hour time with AM/PM.'})

    start, end = parse(parts[0]), parse(parts[1])
    if end <= start:
        raise ValidationError({'time_slot': 'The end time must be after the start time on the same day.'})
    return start, end


def parse_event_date(value):
    parsed = parse_date(value) if isinstance(value, str) else value
    if parsed:
        return parsed
    for fmt in ('%b %d, %Y', '%B %d, %Y'):
        try:
            return datetime.strptime(value, fmt).date()
        except (TypeError, ValueError):
            pass
    raise ValidationError({'date': 'Use a valid event date.'})


def event_interval(event_date, time_slot):
    start, end = parse_time_slot(time_slot)
    tz = timezone.get_current_timezone()
    return (
        timezone.make_aware(datetime.combine(event_date, start), tz),
        timezone.make_aware(datetime.combine(event_date, end), tz),
    )


def venue_period_is_blocked(venue_id, start, end):
    from .models import VenueBlock
    return VenueBlock.objects.filter(venue_id=venue_id, starts_at__lt=end, ends_at__gt=start).exists()
