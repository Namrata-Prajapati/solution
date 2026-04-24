from django.core.management.base import BaseCommand
from django.utils import timezone
from overdue_tasks.models import Task


class Command(BaseCommand):
    help = 'Mark all past-due tasks (not DONE) as OVERDUE'

    def handle(self, *args, **options):
        today = timezone.now().date()

        tasks = Task.objects.filter(
            due_date__lt=today,
        ).exclude(
            status__in=[Task.STATUS_DONE, Task.STATUS_OVERDUE]
        )

        count = tasks.count()
        tasks.update(status=Task.STATUS_OVERDUE)

        self.stdout.write(
            self.style.SUCCESS(f'Successfully marked {count} task(s) as OVERDUE.')
        )
