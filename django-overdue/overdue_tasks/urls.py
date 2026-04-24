from django.urls import path
from .views import MarkOverdueView, OverdueListView, ValidateStatusChangeView

urlpatterns = [
    path('mark',            MarkOverdueView.as_view(),           name='mark-overdue'),
    path('list',            OverdueListView.as_view(),           name='overdue-list'),
    path('validate-status', ValidateStatusChangeView.as_view(),  name='validate-status'),
]
