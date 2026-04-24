from datetime import date

from django.http import JsonResponse
from django.views import View
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

from .models import Task


@method_decorator(csrf_exempt, name='dispatch')
class MarkOverdueView(View):
    """
    POST /api/overdue/mark
    Marks all tasks past due_date (and not DONE) as OVERDUE.
    Called by a cron job or Laravel scheduler.
    """

    def post(self, request):
        today = date.today()

        # Tasks that are past due and not DONE or already OVERDUE
        tasks_to_mark = Task.objects.filter(
            due_date__lt=today,
        ).exclude(
            status__in=[Task.STATUS_DONE, Task.STATUS_OVERDUE]
        )

        count = tasks_to_mark.count()
        tasks_to_mark.update(status=Task.STATUS_OVERDUE)

        return JsonResponse({
            'success': True,
            'message': f'{count} task(s) marked as OVERDUE.',
            'count':   count,
        })


@method_decorator(csrf_exempt, name='dispatch')
class OverdueListView(View):
    """
    GET /api/overdue/list
    Returns all currently overdue tasks.
    """

    def get(self, request):
        tasks = Task.objects.filter(status=Task.STATUS_OVERDUE).values(
            'id', 'title', 'due_date', 'status', 'priority',
            'project_id', 'assigned_to'
        )

        return JsonResponse({
            'success': True,
            'data':    list(tasks),
            'count':   len(list(tasks)),
        })


@method_decorator(csrf_exempt, name='dispatch')
class ValidateStatusChangeView(View):
    """
    POST /api/overdue/validate-status
    Body: { task_id, new_status, is_admin }
    Validates if a status transition is allowed per overdue rules.
    """

    def post(self, request):
        import json
        try:
            body      = json.loads(request.body)
            task_id   = body.get('task_id')
            new_status = body.get('new_status')
            is_admin  = body.get('is_admin', False)

            task = Task.objects.get(id=task_id)

            # Rule 1: OVERDUE → IN_PROGRESS is never allowed
            if task.status == Task.STATUS_OVERDUE and new_status == Task.STATUS_IN_PROGRESS:
                return JsonResponse({
                    'success': False,
                    'allowed': False,
                    'message': 'Overdue tasks cannot be moved back to IN_PROGRESS.',
                }, status=422)

            # Rule 2: Only admin can close (DONE) an overdue task
            if task.status == Task.STATUS_OVERDUE and new_status == Task.STATUS_DONE and not is_admin:
                return JsonResponse({
                    'success': False,
                    'allowed': False,
                    'message': 'Only admins can close overdue tasks.',
                }, status=403)

            return JsonResponse({
                'success': True,
                'allowed': True,
                'message': 'Status change is allowed.',
            })

        except Task.DoesNotExist:
            return JsonResponse({'success': False, 'message': 'Task not found.'}, status=404)
        except Exception as e:
            return JsonResponse({'success': False, 'message': str(e)}, status=500)
